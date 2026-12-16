<script setup>
import { computed, nextTick, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useData } from '../../../composables/data.js'
import { useProjectMetadata } from '../../../composables/projectMetadata.js'
import { useProjects } from '../../../composables/projects.js'
import SectionTemplate from '../_templates/SectionTemplate.vue'
import GalleryGrid from './GalleryGrid.vue'
import GalleryModal from './GalleryModal.vue'

const data = useData()
const route = useRoute()
const { section, ui, projects } = useProjects()
const initialProjectCount = 6
const selectedCategoryId = ref('all')
const showAll = ref(false)
const selectedProjectId = ref(null)
const modal = ref(null)
const selectedProject = computed(() => projects.value.find(project => project.id === selectedProjectId.value))
const categories = computed(() => section.value.content.subcategories
  .filter(category => projects.value.some(project => project.category.id === category.id)))
const visibleProjects = computed(() => {
  if (selectedCategoryId.value !== 'all')
    return projects.value.filter(project => project.category.id === selectedCategoryId.value)
  return showAll.value
    ? projects.value
    : projects.value.slice(0, initialProjectCount)
})

async function openProject(project) {
  const path = route.fullPath
  selectedProjectId.value = project.id
  await nextTick()
  if (route.fullPath === path && selectedProjectId.value === project.id)
    modal.value?.display()
}

useProjectMetadata(() => route.name === 'portfolio'
  ? {
      title: `${ui.value.pageTitle} | Nima Karimi`,
      description: ui.value.description,
      url: 'https://nimakarimi.me/projects',
      robots: 'index, follow',
    }
  : null)
</script>

<template>
  <SectionTemplate :section-data="section">
    <div class="project-filters" role="group" :aria-label="ui.filterLabel">
      <button
        type="button"
        class="project-filter"
        :aria-pressed="selectedCategoryId === 'all'"
        @click="selectedCategoryId = 'all'"
      >
        {{ data.getString('all') }}
      </button>
      <button
        v-for="category in categories"
        :key="category.id"
        type="button"
        class="project-filter"
        :aria-pressed="selectedCategoryId === category.id"
        @click="selectedCategoryId = category.id"
      >
        {{ category.locales.title }}
      </button>
    </div>
    <p class="project-count text-muted" role="status">
      {{ visibleProjects.length }} {{ visibleProjects.length === 1 ? ui.projectSingular : ui.projectCount }}
    </p>
    <GalleryGrid id="projects-grid" :items="visibleProjects" :ui="ui" @open="openProject" />
    <div v-if="selectedCategoryId === 'all' && projects.length > initialProjectCount" class="project-expand">
      <button type="button" class="project-filter" :aria-expanded="showAll" aria-controls="projects-grid" @click="showAll = !showAll">
        {{ showAll ? ui.showLess : ui.showMore }}
      </button>
    </div>
  </SectionTemplate>
  <GalleryModal ref="modal" :project="selectedProject" :ui="ui" @close="selectedProjectId = null" />
</template>

<style lang="scss" scoped>
@import '/src/scss/_theming.scss';

.project-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.project-filter {
  min-height: 44px;
  padding: 0.5rem 1rem;
  border: 1px solid rgba($dark, 0.15);
  border-radius: 2rem;
  background: $white;
  color: $dark;
  font-size: 0.9rem;

  &[aria-pressed='true'] {
    background: $primary;
    border-color: $primary;
    color: $white;
  }

  &:focus-visible {
    outline: 3px solid $primary;
    outline-offset: 3px;
  }
}

.project-count {
  margin: 1rem 0;
  font-size: 0.85rem;
}

.project-expand {
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;
}
</style>
