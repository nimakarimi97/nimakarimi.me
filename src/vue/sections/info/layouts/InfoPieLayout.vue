<script setup>
import { defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'
import InfoItem from '../InfoItem.vue'

/**
 * @property {object[]} items
 */
const props = defineProps({
  items: Array,
})

const InfoPie = defineAsyncComponent(() => import('./InfoPie.vue'))

const isVisible = ref(false)
const elRef = ref(null)
let observer = null

onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          isVisible.value = true
          observer.disconnect()
        }
      })
    },
    { threshold: 0.1 },
  )
  if (elRef.value) {
    observer.observe(elRef.value)
  }
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
  }
})
</script>

<template>
  <div ref="elRef" class="row gx-0 mb-1 mb-md-3 mb-xl-4">
    <!-- Chart Column -->
    <div v-reveal class="col-12 col-xl-5 col-xxl-4 d-flex">
      <div class="chart-wrapper">
        <InfoPie
          v-if="isVisible"
          :items="props.items"
        />
      </div>
    </div>

    <!-- Items Column -->
    <div class="col-12 col-xl-7 col-xxl-8 d-flex pt-3">
      <div class="row gy-1 gy-xl-3 gx-md-5 items-wrapper">
        <div
          v-for="item in props.items"
          :key="item.id"
          v-reveal
          class="col-12 col-sm-6 item-container reveal-stagger"
        >
          <InfoItem
            :item="item"
            :highlighted-header="false"
            :small-description="true"
            :description-with-progress-bar="false"
            icon-color-style="customColor"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@import '/src/scss/_theming.scss';

.chart-wrapper {
  width: 100%;
  height: 100%;
  max-height: clamp(280px, 36.5vh, 430px);
  max-width: calc(100% - 3.5rem);
  align-self: center;

  @include media-breakpoint-down(xxl) {
    max-width: calc(100% - 2.5rem);
  }

  @include media-breakpoint-down(xl) {
    --dimensions: clamp(150px, min(45vw, 45vh), 270px);
    width: var(--dimensions);
    height: var(--dimensions);
    margin: 0 auto calc(var(--dimensions) / 8);
  }
}

.items-wrapper {
  align-self: center;
}

.item-container {
  @include generate-dynamic-styles-with-hash(
    (
      xxxl: (
        min-height: 4rem,
      ),
      xl: (
        min-height: 4rem,
      ),
      lg: (
        min-height: 3.5rem,
      ),
      md: (
        min-height: 3.5rem,
      ),
      sm: (
        min-height: 0,
      ),
    )
  );
}
</style>
