import { onUnmounted, watchEffect } from 'vue'

export function useProjectMetadata(getMetadata) {
  const fields = [
    ['meta[name="description"]', 'content', 'description'],
    ['meta[property="og:title"]', 'content', 'title'],
    ['meta[property="og:description"]', 'content', 'description'],
    ['meta[property="og:url"]', 'content', 'url'],
    ['meta[name="twitter:title"]', 'content', 'title'],
    ['meta[name="twitter:description"]', 'content', 'description'],
    ['link[rel="canonical"]', 'href', 'url'],
    ['meta[name="robots"]', 'content', 'robots'],
  ].map(([selector, attribute, key]) => ({
    element: document.querySelector(selector),
    attribute,
    key,
  }))
  let originalTitle
  let originals

  function restore() {
    if (!originals)
      return
    document.title = originalTitle
    for (const [index, field] of fields.entries()) {
      if (originals[index] == null)
        field.element?.removeAttribute(field.attribute)
      else
        field.element?.setAttribute(field.attribute, originals[index])
    }
    originals = null
  }

  const stop = watchEffect(() => {
    const metadata = getMetadata()
    if (!metadata) {
      restore()
      return
    }

    if (!originals) {
      originalTitle = document.title
      originals = fields.map(field => field.element?.getAttribute(field.attribute))
    }
    document.title = metadata.title
    for (const field of fields)
      field.element?.setAttribute(field.attribute, metadata[field.key])
  }, { flush: 'sync' })

  onUnmounted(() => {
    stop()
    restore()
  })
}
