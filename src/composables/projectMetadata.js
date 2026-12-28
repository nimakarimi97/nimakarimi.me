import { onUnmounted, watchEffect } from 'vue'

function getFields() {
  return [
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
}

export function setPageMetadata(metadata, fields = getFields()) {
  document.title = metadata.title
  for (const field of fields) {
    if (metadata[field.key] != null)
      field.element?.setAttribute(field.attribute, metadata[field.key])
  }
}

export function useProjectMetadata(getMetadata) {
  const fields = getFields()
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
    setPageMetadata(metadata, fields)
  }, { flush: 'sync' })

  onUnmounted(() => {
    stop()
    restore()
  })
}
