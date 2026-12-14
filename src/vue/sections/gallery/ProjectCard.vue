<script setup>
import Tags from '../../components/Tags.vue'
import ProjectLinks from './ProjectLinks.vue'
import ProjectMedia from './ProjectMedia.vue'

defineProps({
  project: { type: Object, required: true },
  ui: { type: Object, required: true },
})

const emit = defineEmits(['open'])

function onCardClick(event) {
  if (!event.target.closest('a, button'))
    emit('open')
}
</script>

<template>
  <article class="project-card" :class="{ 'project-card-featured': project.featured }" :data-project="project.id" @click="onCardClick">
    <button type="button" class="project-preview" :aria-label="`${ui.viewDetails}: ${project.locales.name}`" @click="emit('open')">
      <ProjectMedia :project="project" />
      <span v-if="project.featured" class="project-featured">
        <i class="fa-solid fa-star" aria-hidden="true" /> {{ ui.featured }}
      </span>
    </button>
    <div class="project-card-body">
      <div class="project-meta">
        <span>{{ project.category.locales.title }}</span>
        <span v-if="project.status" class="project-status" :class="{ deprecated: project.status === 'deprecated' }">
          {{ ui.statuses[project.status] }}
        </span>
      </div>
      <h2>
        <button type="button" class="project-name" @click="emit('open')">
          {{ project.locales.name }}
        </button>
      </h2>
      <p class="project-summary">
        {{ project.locales.summary }}
      </p>
      <Tags :items="project.technologies.slice(0, 3)" />
      <div class="project-card-actions">
        <ProjectLinks :project="project" :ui="ui" />
        <button type="button" class="project-details" @click="emit('open')">
          {{ ui.viewDetails }} <i class="fa-solid fa-arrow-right" aria-hidden="true" />
        </button>
      </div>
    </div>
  </article>
</template>

<style lang="scss" scoped>
@import '/src/scss/_theming.scss';

.project-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba($dark, 0.1);
  border-radius: 16px;
  background: $white;
  box-shadow: 0 6px 24px rgba($dark, 0.04);
  overflow: hidden;
  transition: box-shadow 0.2s ease;

  &:hover,
  &:focus-within {
    box-shadow: 0 12px 32px rgba($primary, 0.12);
  }

  &-featured {
    border-color: rgba($primary, 0.35);
  }
}

.project-preview {
  position: relative;
  display: block;
  padding: 0.6rem;
  border: 0;
  background: transparent;
  text-align: left;
}

.project-featured {
  position: absolute;
  top: 1rem;
  left: 1rem;
  padding: 0.3rem 0.6rem;
  border-radius: 1rem;
  background: $primary;
  color: $white;
  font-size: 0.7rem;
}

.project-card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 0.75rem 1.25rem 1.25rem;
}

.project-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  color: $light-7;
  font-size: 0.7rem;
}

.project-status {
  border-radius: 1rem;
  padding: 0.2rem 0.5rem;
  background: $light-1;
  border: 1px solid $light-3;

  &.deprecated {
    background: #fff4e5;
    border-color: #e5c79b;
    color: #754a16;
  }
}

h2 {
  margin: 0.85rem 0 0.6rem;
  font-family: $custom-subheadings-font-family;
  font-size: 1.05rem;
  line-height: 1.45;

  .project-name {
    padding: 0;
    border: 0;
    background: transparent;
    color: $dark;
    font: inherit;
    font-weight: inherit;
    text-align: left;
  }
}

.project-summary {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: $light-7;
  font-size: 0.9rem;
  line-height: 1.6;
}

:deep(.tags) {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: 1rem;

  .tag {
    margin: 0;
    white-space: normal;
  }
}

.project-card-actions {
  margin-top: auto;
  padding-top: 0.75rem;
  border-top: 1px solid $light-2;
}

.project-details {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: $dark;
  font-size: 0.85rem;
  font-weight: 700;
  text-decoration: none;
}

a:focus-visible,
button:focus-visible {
  outline: 3px solid $primary;
  outline-offset: -3px;
  border-radius: 4px;
}

@media (prefers-reduced-motion: reduce) {
  .project-card {
    transition: none;
  }
}
</style>
