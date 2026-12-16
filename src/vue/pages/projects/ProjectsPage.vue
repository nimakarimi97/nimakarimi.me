<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useProjectMetadata } from '../../../composables/projectMetadata.js'
import { useProjects } from '../../../composables/projects.js'
import SectionTemplate from '../../sections/_templates/SectionTemplate.vue'
import ProjectDetails from '../../sections/gallery/ProjectDetails.vue'

const route = useRoute()
const { section, ui, projects } = useProjects()
const project = computed(() => projects.value.find(project => project.slug === route.params.slug))
const title = computed(() => project.value?.locales.name || ui.value.notFoundTitle)
const description = computed(() => project.value?.locales.summary || ui.value.notFoundDescription)
const detailSection = computed(() => ({
  ...section.value,
  standalone: true,
  content: {
    locales: { title: title.value, description: description.value },
  },
}))
useProjectMetadata(() => {
  if (route.name !== 'project-detail')
    return null

  const missing = !project.value
  return {
    title: `${title.value} | Nima Karimi`,
    description: description.value,
    url: `https://nimakarimi.me/projects${project.value
      ? `/${project.value.slug}`
      : ''}`,
    robots: missing ? 'noindex, follow' : 'index, follow',
  }
})
</script>

<template>
  <main class="projects-page">
    <SectionTemplate :section-data="detailSection">
      <template #before-header>
        <router-link to="/projects" class="project-back">
          <i class="fa-solid fa-arrow-left" aria-hidden="true" /> {{ ui.back }}
        </router-link>
      </template>
      <ProjectDetails v-if="project" :project="project" :ui="ui" />
      <p v-else role="status">
        {{ ui.notFoundHelp }}
      </p>
    </SectionTemplate>
  </main>
</template>

<style lang="scss" scoped>
@import '/src/scss/_theming.scss';

.project-back {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 44px;
  margin-bottom: 1.5rem;
  color: $primary;
}

.projects-page :deep(a:focus-visible) {
  outline: 3px solid $primary;
  outline-offset: 3px;
}
</style>
