<script setup>
import { computed } from 'vue'
import Tags from '../../components/Tags.vue'
import ProjectLinks from './ProjectLinks.vue'
import ProjectMedia from './ProjectMedia.vue'

const props = defineProps({
  project: { type: Object, required: true },
  ui: { type: Object, required: true },
  headingTag: { type: String, default: 'h2' },
})

const proseSections = computed(() => ['overview', 'motivation', 'solution']
  .filter(key => props.project.locales[key]))
const listSections = computed(() => ['features', 'challenges', 'results']
  .filter(key => props.project.locales[key]?.length))
</script>

<template>
  <article class="project-detail" :data-project="project.id">
    <div class="detail-intro">
      <ProjectMedia :project="project" eager />
      <div class="detail-facts">
        <p class="detail-category">
          {{ project.category.locales.title }}
        </p>
        <p v-if="project.status" class="detail-status">
          {{ ui.statuses[project.status] }}
        </p>
        <p v-if="project.status === 'deprecated'" class="deprecated-notice">
          {{ ui.deprecatedNotice }}
        </p>
        <component :is="headingTag" v-if="project.technologies.length" class="detail-heading">
          {{ ui.technologies }}
        </component>
        <Tags :items="project.technologies" />
        <ProjectLinks :project="project" :ui="ui" />
      </div>
    </div>
    <section v-for="key in proseSections" :key="key" class="detail-section">
      <component :is="headingTag" class="detail-heading">
        {{ ui[key] }}
      </component>
      <p>{{ project.locales[key] }}</p>
    </section>
    <section v-for="key in listSections" :key="key" class="detail-section">
      <component :is="headingTag" class="detail-heading">
        {{ ui[key] }}
      </component>
      <ul>
        <li v-for="item in project.locales[key]" :key="item">
          {{ item }}
        </li>
      </ul>
    </section>
    <section v-if="project.screenshots?.length" class="detail-section">
      <component :is="headingTag" class="detail-heading">
        {{ ui.gallery }}
      </component>
      <div class="project-screenshots">
        <figure v-for="image in project.screenshots" :key="image.src">
          <a :href="image.src" target="_blank" rel="noopener noreferrer">
            <img :src="image.src" :alt="image.locales.caption" loading="lazy" decoding="async" width="960" height="600">
            <span class="visually-hidden">{{ ui.externalLink }}</span>
          </a>
          <figcaption>{{ image.locales.caption }}</figcaption>
        </figure>
      </div>
    </section>
  </article>
</template>

<style lang="scss" scoped>
@import '/src/scss/_theming.scss';

.detail-intro {
  display: grid;
  gap: 2rem;
  align-items: center;
  margin-bottom: 2.5rem;

  @media (min-width: 1200px) {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  }
}

.detail-category,
.detail-status {
  font-size: 0.9rem;
  font-weight: 700;
  color: $primary;
}

.deprecated-notice {
  padding: 1rem;
  border-left: 3px solid #a36b24;
  background: #fff4e5;
  color: #754a16;
  border-radius: $default-border-radius;
}

.detail-section {
  max-width: 75ch;
  margin: 2rem 0;
  line-height: 1.8;
}

.detail-heading {
  margin-bottom: 1rem;
  font-family: $custom-subheadings-font-family;
  font-size: 1.2rem;
}

:deep(.tags) {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;

  .tag {
    margin: 0;
    white-space: normal;
  }
}

.project-screenshots {
  display: grid;
  gap: 1.5rem;

  img {
    width: 100%;
    height: auto;
    border-radius: $default-border-radius;
  }

  figcaption {
    margin-top: 0.5rem;
    color: $light-7;
    font-size: 0.85rem;
  }
}
</style>
