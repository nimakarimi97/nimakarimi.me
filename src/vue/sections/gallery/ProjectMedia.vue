<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  project: { type: Object, required: true },
  eager: Boolean,
})

const failed = ref(false)
const source = computed(() => props.project.thumbnail || props.project.logoUrl)
watch(source, () => {
  failed.value = false
})

function onImageError() {
  console.warn(`Could not load project image: ${source.value}`)
  failed.value = true
}
</script>

<template>
  <div class="project-media" :class="{ 'project-media-preview': project.thumbnail, 'project-media-large-logo': project.largeLogo }">
    <img
      v-if="source && !failed"
      :src="source"
      :alt="project.locales.name"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      width="640"
      height="360"
      @error="onImageError"
    >
    <i v-else-if="project.faIcon" :class="project.faIcon" class="project-brand-icon" role="img" :aria-label="project.locales.name" />
    <span v-else class="project-emoji" role="img" :aria-label="project.locales.name">
      {{ project.emoji }}
    </span>
  </div>
</template>

<style lang="scss" scoped>
@import '/src/scss/_theming.scss';

.project-media {
  display: grid;
  place-items: center;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: $default-border-radius;
  background:
    radial-gradient(circle at 80% 10%, rgba($primary, 0.12), transparent 65%), linear-gradient(145deg, $white, $light-2);

  img {
    width: 28%;
    height: 60%;
    object-fit: contain;
  }

  &-preview img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  &-large-logo {
    position: relative;

    img {
      position: absolute;
      inset: 5%;
      width: 90%;
      height: 90%;
    }
  }
}

.project-emoji {
  font-size: clamp(3rem, 5vw, 4.5rem);
  line-height: 1.4;
}

.project-brand-icon {
  color: #1d9bf0;
  font-size: clamp(3rem, 5vw, 4.5rem);
}
</style>
