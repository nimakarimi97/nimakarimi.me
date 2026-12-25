import { createApp } from 'vue'
import { useData } from './composables/data.js'
import { useLanguage } from './composables/language.js'
import { useNavigation } from './composables/navigation.js'
import { createAppRouter } from './router/router.js'
import App from './vue/core/App.vue'
import './fonts.js'
import 'lenis/dist/lenis.css'
import './scss/style.scss'

// Report uncaught client errors as Simple Analytics events (message only,
// capped and de-duplicated; no stack traces or user data). The stub queues
// events until the async analytics script loads.
window.sa_event = window.sa_event || function (...args) {
  (window.sa_event.q = window.sa_event.q || []).push(args)
}
const reportedErrors = new Set()
function reportClientError(message) {
  const text = String(message || 'Unknown error').slice(0, 255)
  if (reportedErrors.has(text) || reportedErrors.size >= 5)
    return
  reportedErrors.add(text)
  window.sa_event('client_error', { message: text })
}
window.addEventListener('error', event => reportClientError(event.message))
window.addEventListener('unhandledrejection', event => reportClientError(event.reason?.message || event.reason))

const data = useData()

data.fetchEssentials().then(() => {
  const language = useLanguage()
  language.init(data.getSettings().supportedLanguages)

  const navigation = useNavigation()
  navigation.init(data.getSections(), data.getCategories())

  const router = createAppRouter()
  const app = createApp(App)

  /** @type {WeakMap<Element, IntersectionObserver>} */
  const _revealObservers = new WeakMap()

  app.directive('reveal', {
    mounted(el) {
      el.classList.add('reveal')

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              el.classList.add('revealed')
              observer.unobserve(el)
              _revealObservers.delete(el)
            }
          })
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -60px 0px',
        },
      )

      _revealObservers.set(el, observer)
      observer.observe(el)
    },
    unmounted(el) {
      const observer = _revealObservers.get(el)
      if (observer) {
        observer.disconnect()
        _revealObservers.delete(el)
      }
    },
  })

  app.use(router).mount('#app')
}).catch((error) => {
  console.error('Failed to load site data:', error)
  reportClientError(`Boot data load failed: ${error?.message || error}`)
  const app = document.querySelector('#app')
  if (app) {
    app.innerHTML = '<main style="color:#f8f9fa;font-family:sans-serif;padding:2rem;text-align:center">'
      + '<h1>Nima Karimi</h1><p>The site could not load its content. '
      + 'Please check your connection and <a href="/" style="color:#8ec5ff">try again</a>.</p></main>'
  }
})
