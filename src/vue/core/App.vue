<script setup>
import { computed, nextTick, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { useData } from '../../composables/data.js'
import { useLayout } from '../../composables/layout.js'
import { useLenis } from '../../composables/lenis.js'
import { setPageMetadata } from '../../composables/projectMetadata.js'
import { useUtils } from '../../composables/utils.js'
import { getRouteMetadata } from '../../routeMetadata.js'
import DownloadButton from '../components/DownloadButton.vue'
import Layout from '../core/Layout.vue'
import FeedbackView from './FeedbackView.vue'

const data = useData()
const layout = useLayout()
const lenis = useLenis()
const utils = useUtils()
const route = useRoute()

const feedbackView = ref(null)
const dataDidLoad = ref(false)
const appDidLoad = ref(false)
let intervalId = null
let scrollInitFrame = 0

const showDownloadButton = ref(false)

const isStandaloneRoute = computed(() => {
  const p = route.path.toLowerCase()
  return (
    p === '/'
    || p === '/story'
    || p.startsWith('/partners')
    || p === '/biz'
    || p === '/business'
    || p === '/partner'
    || p.startsWith('/instagram-tracker')
    || p === '/ig'
    || p === '/ig-tracker'
    || p === '/ig-insights'
    || p === '/video-hotkeys-help'
  )
})

const clipboardText = ref(null)

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text)
    clipboardText.value = text
  } catch {
    clipboardText.value = null
  }
}

provide('clipboardText', clipboardText)
provide('copyToClipboard', copyToClipboard)

watch(
  () => route.path,
  (newPath, oldPath) => {
    if (newPath !== oldPath) {
      // The gallery and project details manage their own localized metadata.
      const metadata = getRouteMetadata(newPath)
      if (metadata && route.name !== 'portfolio')
        setPageMetadata(metadata)

      const isResumePath = (p) => {
        if (!p)
          return false
        const normalized = p.toLowerCase().replace(/^\//, '')
        return [
          'about',
          'home',
          'experience',
          'projects',
          'education',
          'skills',
          'hobbies',
          'contact',
        ].includes(normalized)
      }

      const isSwitchingResumeSections = isResumePath(newPath) && isResumePath(oldPath) && window.innerWidth >= 992

      if (!isSwitchingResumeSections) {
        lenis.scrollTo(0, { immediate: true })
      }
      nextTick(lenis.refreshScrollTriggers)
    }
  },
)

onMounted(() => {
  scrollInitFrame = requestAnimationFrame(() => {
    scrollInitFrame = requestAnimationFrame(() => {
      lenis.initLenis().catch(error => console.error('Failed to initialize smooth scrolling:', error))
    })
  })
  layout.setFeedbackView(feedbackView)
  if (isStandaloneRoute.value) {
    // On standalone pages (story, partners): load data silently without the preloader overlay
    _onPreloaderShown().then(() => _onPreloadCompleted())
  } else {
    _startPreloading()
  }
})

onUnmounted(() => {
  cancelAnimationFrame(scrollInitFrame)
  lenis.destroy()
})

/**
 * @type {ComputedRef<boolean>}
 */
const _isPreloaderEnabled = computed(() => {
  return data.getSettings().preloaderEnabled
})

/**
 * @return {Promise<void>}
 * @private
 */
async function _startPreloading() {
  clearInterval(intervalId)
  if (_isPreloaderEnabled.value) {
    feedbackView.value.setLoaderListeners(_onPreloaderShown, _onPreloadCompleted)
    feedbackView.value.setLoader(data.getString('loading'), '/images/icons/resume.ico')
  } else {
    await _onPreloaderShown()
  }
}

/**
 * @private
 */
async function _onPreloaderShown() {
  intervalId = setInterval(() => {
    _checkLoadProgress()
  }, 1000 / 30)

  await data.fetchAll()
  dataDidLoad.value = true
  if (!_isPreloaderEnabled.value) {
    _onPreloadCompleted()
    layout.setPageScrollingEnabled(true)
  }
}

/**
 * @private
 */
function _checkLoadProgress() {
  if (!_isPreloaderEnabled.value) {
    return
  }

  const jsonLoadProgress = data.getLoadProgress()
  const imageCount = layout.getImageCount()

  let imageLoadProgress = 0
  if (imageCount.total > 0) {
    imageLoadProgress = Math.round((100 * imageCount.loaded) / imageCount.total)
  } else if (jsonLoadProgress === 100) {
    imageLoadProgress = 100
  }

  const loadProgress = (jsonLoadProgress + imageLoadProgress * 4) / 5
  feedbackView.value.updateLoaderProgress(loadProgress)
}

/**
 * @private
 */
function _onPreloadCompleted() {
  appDidLoad.value = true
  clearInterval(intervalId)
  showDownloadButton.value = true
}
</script>

<template>
  <!-- Feedbacks -->
  <FeedbackView ref="feedbackView" />

  <!-- Standalone pages (Story, Business Development / Partners) -->
  <router-view v-if="isStandaloneRoute" />

  <!-- Main App -->
  <template v-else>
    <Layout
      v-if="dataDidLoad"
      v-show="!utils.isTouchDevice() || appDidLoad"
    >
      <router-view />
    </Layout>

    <DownloadButton v-if="showDownloadButton" text="My CV" />
  </template>
</template>
