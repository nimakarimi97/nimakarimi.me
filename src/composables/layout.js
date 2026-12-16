/**
 * Created by Nima Karimi on 08.23.2023
 * This composable will implement helper methods that manipulate DOM elements.
 */
import { useConstants } from './constants.js'
import { useLenis } from './lenis.js'

const constants = useConstants()

/**
 * @type {Ref<any>|null}
 * @private
 */
let _feedbackView = null

export function useLayout() {
  const lenis = useLenis()

  /**
   * @param {string} breakpoint
   * @return {boolean}
   */
  const isBootstrapBreakpoint = (breakpoint) => {
    return window.innerWidth >= constants.BOOTSTRAP_BREAKPOINTS[breakpoint]
  }

  /**
   * @return {string}
   */
  const getBootstrapBreakpoint = () => {
    const windowWidth = window.innerWidth
    let windowBreakpoint = ''

    for (const breakpoint in constants.BOOTSTRAP_BREAKPOINTS) {
      if (windowWidth >= constants.BOOTSTRAP_BREAKPOINTS[breakpoint]) {
        windowBreakpoint = breakpoint
      }
    }

    return windowBreakpoint
  }

  /**
   * @param {Ref<any>|null} feedbackView
   */
  const setFeedbackView = (feedbackView) => {
    _feedbackView = feedbackView
  }

  /**
   * @return {*}
   */
  const getFeedbackView = () => {
    if (_feedbackView) {
      return _feedbackView.value
    }

    return null
  }

  /**
   * @param {boolean} enabled
   */
  const setPageScrollingEnabled = (enabled) => {
    const root = document.getElementsByTagName('html')[0]
    if (!enabled) {
      lenis.stop()
      document.body.className = constants.HTML_CLASSES.bodyNoScroll
      root.className += ` ${constants.HTML_CLASSES.bodyNoScroll}`
    } else {
      lenis.start()
      document.body.className = constants.HTML_CLASSES.bodyScroll
      root.className = ''
    }
  }

  /**
   * @param {HTMLElement} element
   * @return {boolean}
   */
  const isElementOutsideBounds = (element) => {
    const rect = element.getBoundingClientRect()

    return rect.bottom < 0 || rect.right < 0 || rect.left > window.innerWidth || rect.top > window.innerHeight
  }

  /**
   * @return {{loaded: number, total: number}}
   */
  const getImageCount = () => {
    const imageElements = document.querySelectorAll(`.${constants.HTML_CLASSES.imageViewImage}`)
    let totalImages = 0

    const loadedImages = Array.from(imageElements).reduce((count, image) => {
      if (!image.classList.contains(constants.HTML_CLASSES.imageViewImageIgnoredOnCount)) {
        totalImages++
        if (image.getAttribute('loadStatus') !== constants.LoadStatus.LOADING)
          return count + 1
      }
      return count
    }, 0)

    return { loaded: loadedImages, total: totalImages }
  }

  /**
   * @return {{}}
   */
  const getStylePreferencesForPlugins = () => {
    const preferences = {}
    preferences.colors = {
      primary: getComputedStyle(document.documentElement).getPropertyValue('--bs-primary'),
      dark: getComputedStyle(document.documentElement).getPropertyValue('--bs-dark'),
    }

    preferences.colors.random = constants.RANDOM_COLOR_ARRAY.slice()
    return preferences
  }

  /**
   * @param {number} scrollY
   * @param {boolean} withTimeout
   */
  const instantScrollTo = (scrollY, withTimeout) => {
    _applyAfterTimeout(() => {
      lenis.scrollTo(scrollY ?? 0, { immediate: true })
    }, withTimeout ? 10 : 0)
  }

  /**
   * @param {number} scrollY
   * @param {boolean} withTimeout
   */
  const smoothScrollTo = (scrollY, withTimeout) => {
    _applyAfterTimeout(() => {
      lenis.scrollTo(scrollY ?? 0)
    }, withTimeout ? 50 : 0)
  }

  /**
   * @param {string} elementId
   * @param {boolean} withTimeout
   */
  const instantScrollToElement = (elementId, withTimeout) => {
    _applyAfterTimeout(() => {
      const target = typeof elementId === 'string'
        ? document.getElementById(elementId)
        : elementId
      if (target) {
        lenis.scrollTo(target, { immediate: true })
      } else {
        setTimeout(() => {
          const el = typeof elementId === 'string'
            ? document.getElementById(elementId)
            : elementId
          if (el) {
            lenis.scrollTo(el, { immediate: true })
          }
        }, 200)
      }
    }, withTimeout ? 500 : 0)
  }

  /**
   * @param {string} elementId
   * @param {boolean} withTimeout
   */
  const smoothScrollToElement = (elementId, withTimeout) => {
    _applyAfterTimeout(() => {
      const target = typeof elementId === 'string'
        ? document.getElementById(elementId)
        : elementId
      if (target) {
        lenis.scrollTo(target)
      } else {
        setTimeout(() => {
          const el = typeof elementId === 'string'
            ? document.getElementById(elementId)
            : elementId
          if (el) {
            lenis.scrollTo(el)
          }
        }, 200)
      }
    }, withTimeout ? 500 : 0)
  }

  /**
   * @param {Function} closure
   * @param {number} timeout
   * @private
   */
  function _applyAfterTimeout(closure, timeout) {
    if (timeout) {
      setTimeout(closure, timeout)
    } else {
      closure()
    }
  }

  return {
    isBootstrapBreakpoint,
    getBootstrapBreakpoint,
    setFeedbackView,
    getFeedbackView,
    getImageCount,
    getStylePreferencesForPlugins,
    isElementOutsideBounds,
    setPageScrollingEnabled,
    instantScrollTo,
    smoothScrollTo,
    instantScrollToElement,
    smoothScrollToElement,
  }
}
