<script setup>
import ProjectCard from './ProjectCard.vue'

defineProps({
  items: { type: Array, required: true },
  ui: { type: Object, required: true },
})

const emit = defineEmits(['open'])
</script>

<template>
  <TransitionGroup name="project" tag="div" class="gallery-grid" appear>
    <ProjectCard v-for="item in items" :key="item.id" :project="item" :ui="ui" @open="emit('open', item)" />
  </TransitionGroup>
</template>

<style lang="scss" scoped>
.gallery-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
  align-items: stretch;

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: 1440px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.project-enter-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.project-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

@media (prefers-reduced-motion: reduce) {
  .project-enter-active {
    transition: none;
  }

  .project-enter-from {
    opacity: 1;
    transform: none;
  }
}
</style>
