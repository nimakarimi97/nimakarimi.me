<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useData } from '../../composables/data.js'
import { useLanguage } from '../../composables/language.js'
import { useLayout } from '../../composables/layout.js'
import { useNavigation } from '../../composables/navigation.js'
import { useUtils } from '../../composables/utils.js'
import LegalLinks from '../components/LegalLinks.vue'

import ScrollProgressBar from '../components/ScrollProgressBar.vue'
import StoryToast from '../components/StoryToast.vue'
import NavSidebar from '../navigation/default/NavSidebar.vue'
import NavHeader from '../navigation/mobile/NavHeader.vue'
import NavTabs from '../navigation/mobile/NavTabs.vue'

const data = useData()
const navigation = useNavigation()
const layout = useLayout()
const language = useLanguage()
const route = useRoute()
const router = useRouter()
const utils = useUtils()

const scrollProgress = ref(0)

const _lastScrollY = { target: null, position: null }
const _parallaxBlobs = {
  primary: null,
  accent: null,
  highlight: null,
}
let _scrollRafId = null
let _prefersReducedMotion = false

/**
 * @private
 */
onMounted(() => {
  _prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  _cacheParallaxBlobs()

  window.addEventListener('resize', _onWindowChangeEvent)
  window.addEventListener('scroll', _onScroll, { passive: true })
  watch(
    () => route.name,
    () => {
      _onRouteChanged()
    },
  )
  watch(
    () => language.getSelectedLanguage(),
    () => {
      _onLanguageChanged()
    },
  )
  _onWindowChangeEvent()

  nextTick(() => _scrollToRouteSectionWithRetry(false))
})

/**
 * @private
 */
onUnmounted(() => {
  window.removeEventListener('resize', _onWindowChangeEvent)
  window.removeEventListener('scroll', _onScroll)
  if (_scrollRafId !== null) {
    window.cancelAnimationFrame(_scrollRafId)
    _scrollRafId = null
  }
})

/**
 * @private
 */
function _cacheParallaxBlobs() {
  _parallaxBlobs.primary = document.querySelector('.blob-primary')
  _parallaxBlobs.accent = document.querySelector('.blob-accent')
  _parallaxBlobs.highlight = document.querySelector('.blob-highlight')
}

/**
 * @private
 */
function _onScroll() {
  if (_scrollRafId !== null) {
    return
  }

  _scrollRafId = window.requestAnimationFrame(() => {
    _scrollRafId = null
    // Navigation scroll-spy + parallax in one throttled frame
    _onWindowChangeEvent()
  })
}

/**
 * @private
 */
function _updateParallaxBlobs() {
  if (_prefersReducedMotion) {
    return
  }

  if (!_parallaxBlobs.primary || !_parallaxBlobs.accent || !_parallaxBlobs.highlight) {
    _cacheParallaxBlobs()
  }

  const scrollY = window.scrollY

  if (_parallaxBlobs.primary) {
    _parallaxBlobs.primary.style.transform = `translate3d(0, ${scrollY * 0.12}px, 0)`
  }
  if (_parallaxBlobs.accent) {
    _parallaxBlobs.accent.style.transform = `translate3d(0, ${scrollY * -0.18}px, 0)`
  }
  if (_parallaxBlobs.highlight) {
    _parallaxBlobs.highlight.style.transform = `translate3d(0, ${scrollY * 0.06}px, 0)`
  }
}

/**
 * Triggered whenever there's a change on the scroll status / windows size.
 * @private
 */
function _onWindowChangeEvent() {
  // Update scroll progress
  const scrollTop = window.scrollY
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  scrollProgress.value = docHeight > 0
    ? (scrollTop / docHeight) * 100
    : 0

  // current navigation status...
  const isNavigationModeAllAtOnce = navigation.isAllAtOnceMode()
  const activeSectionId = navigation.getActiveSectionId()

  navigation.update(route.meta.sectionId || route.name)

  // checks if there was a change on the navigation mode...
  if (isNavigationModeAllAtOnce !== navigation.isAllAtOnceMode()) {
    _onNavigationModeChanged(activeSectionId)
  }

  _updateParallaxBlobs()
}

/**
 * Triggered whenever there's a change on the current route.
 * This triggers only on small screens when the navigation mode is "ONE_AT_ONCE".
 * @private
 */
function _onRouteChanged() {
  // Shows the loading spinner
  // if (Math.abs(window.scrollY) > 0) {
  // const feedbackView = layout.getFeedbackView()
  // feedbackView.showActivitySpinner(`${data.getString('loading')}...`)

  // setTimeout(() => {
  //   feedbackView.hideActivitySpinner()
  // }, 150)
  // }

  _onWindowChangeEvent()
  _scrollToRouteSectionWithRetry(false, true)
}

/**
 * @return {string|null}
 * @private
 */
function _getRouteSectionId() {
  const targetSection = String(route.meta.sectionId || route.name || route.path.replace(/^\//, '') || '').toLowerCase()
  if (!targetSection || targetSection === 'about' || targetSection === 'story' || targetSection === 'home') {
    return null
  }

  return targetSection
}

/**
 * @param {boolean} withInitialDelay
 * @param {boolean} smooth
 * @private
 */
function _scrollToRouteSectionWithRetry(withInitialDelay, smooth = false) {
  navigation.update(route.meta.sectionId || route.name)

  if (!navigation.isAllAtOnceMode()) {
    return
  }

  const targetSection = _getRouteSectionId()
  if (!targetSection) {
    return
  }

  let attempts = 0
  const maxAttempts = 40
  const attemptScroll = () => {
    const targetElement = document.getElementById(targetSection)
    const isLoading = document.querySelector('.loader-full-screen') !== null
    if (targetElement && targetElement.getBoundingClientRect().height > 0 && (smooth || !isLoading)) {
      if (smooth) {
        layout.smoothScrollToElement(targetElement, withInitialDelay)
      } else {
        layout.instantScrollToElement(targetElement, withInitialDelay)
      }
      return
    }

    attempts++
    if (attempts < maxAttempts) {
      setTimeout(attemptScroll, 150)
    }
  }

  attemptScroll()
}

/**
 * Triggered whenever the user selects a new language.
 * @private
 */
function _onLanguageChanged() {
  const activeSectionId = navigation.getActiveSectionId()
  if (navigation.isAllAtOnceMode()) {
    layout.instantScrollTo(window.scrollY - 100, true)
    layout.smoothScrollToElement(activeSectionId, true)
  }
}

/**
 * Triggered whenever there's a navigation mode change after a window resize.
 * @private
 * @param {string} previousActiveSectionId
 */
function _onNavigationModeChanged(previousActiveSectionId) {
  if (route.meta.sectionId) {
    layout.instantScrollTo(0, true)
    return
  }

  const feedbackView = layout.getFeedbackView()

  if (!utils.isTouchDevice()) {
    feedbackView.showActivitySpinner(`${data.getString('loading')}...`)
    setTimeout(() => {
      feedbackView.hideActivitySpinner()
    }, 300)
  }

  if (navigation.isOneAtOnceMode()) {
    router.push({ name: previousActiveSectionId })
    layout.instantScrollTo(0, true)
  } else {
    layout.instantScrollToElement(previousActiveSectionId, true)
  }
}

/**
 * @param {string} sectionId
 * @private
 */
function _navigateToSection(sectionId) {
  navigation.registerSectionVisit(sectionId)
  if (navigation.isAllAtOnceMode() && !route.meta.sectionId && document.getElementById(sectionId)) {
    layout.smoothScrollToElement(sectionId, false)
    return
  }

  const routeName = route.name
  router.push({ name: sectionId })
  navigation.update(routeName)

  layout.instantScrollTo(0, true)
  if (_lastScrollY.target === sectionId) {
    layout.smoothScrollTo(_lastScrollY.position, true)
  }

  _lastScrollY.target = routeName
  _lastScrollY.position = window.scrollY
}

/**
 * @param {string} categoryId
 * @private
 */
function _navigateToCategory(categoryId) {
  const targetSectionId = navigation.getLastVisitedSectionOn(categoryId)
  _navigateToSection(targetSectionId)
}
</script>

<template>
  <div class="resume">
    <!-- Scroll Progress Bar -->
    <ScrollProgressBar :scroll-progress="scrollProgress" />

    <!-- Navigation (Large Screens) -->
    <div
      class="sidebar-column"
      :class="navigation.isSidebarExpanded() ? '' : 'sidebar-column-shrink'"
    >
      <!-- Sidebar -->
      <NavSidebar @link-clicked="_navigateToSection" />
    </div>

    <!-- Content -->
    <div
      class="content-column"
      :class="navigation.isSidebarExpanded() ? '' : 'content-column-expand'"
    >
      <!-- Parallax Background Blobs -->
      <div class="parallax-bg">
        <div class="blur-blob blob-primary" />
        <div class="blur-blob blob-accent" />
        <div class="blur-blob blob-highlight" />
      </div>

      <!-- Navigation Header (Small Screens) -->
      <NavHeader @link-clicked="_navigateToSection" />

      <!-- Website Sections -->
      <slot />

      <LegalLinks class="layout-legal-links" />
    </div>

    <!-- Navigation Category Tabs (Small Screens) -->
    <div class="nav-tabs-column">
      <NavTabs @link-clicked="_navigateToCategory" />
    </div>

    <!-- Story Toast -->
    <StoryToast />
  </div>
</template>

<style lang="scss" scoped>
@import '/src/scss/_theming.scss';

.layout-legal-links {
  position: relative;
  padding: 1.5rem 1rem 1.5rem;
  color: $text-muted;
}

.resume {
  display: flex;
  min-height: 100vh;
  background-color: $nav-background-color;

  @include media-breakpoint-down($navigation-sidebar-breakpoint) {
    background-color: $background-color;
  }
}

.sidebar-column {
  width: $nav-sidebar-column-size;
  min-height: 100vh;

  background-color: $dark;

  @include media-breakpoint-down($navigation-sidebar-breakpoint) {
    display: none;
  }
}

.sidebar-column-shrink {
  width: $nav-sidebar-column-size-shrink;
  transition: $nav-sidebar-transition;
}

.content-column {
  width: calc(100vw - $nav-sidebar-column-size);
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  // `clip` keeps the horizontal clipping without creating a scroll container, so descendants can use `position: sticky`.
  overflow: clip;

  background-color: $background-color;

  @include media-breakpoint-down($navigation-sidebar-breakpoint) {
    width: 100vw !important;
  }
}

.content-column-expand {
  width: calc(100vw - $nav-sidebar-column-size-shrink);
  transition: $nav-sidebar-transition;
}

.nav-header,
.nav-tabs-column {
  display: none;

  @include media-breakpoint-down($navigation-sidebar-breakpoint) {
    display: block;
  }
}

.nav-tabs-column {
  @include media-breakpoint-down($navigation-sidebar-breakpoint) {
    position: fixed;
    bottom: 0;
    left: 0;
    z-index: 99;
  }
}
</style>
