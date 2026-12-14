<script setup>
defineProps({
  project: { type: Object, required: true },
  ui: { type: Object, required: true },
})
</script>

<template>
  <div v-if="project.links?.length" class="project-links">
    <template v-for="link in project.links" :key="link.href">
      <router-link v-if="link.route" :to="link.href" class="project-link">
        {{ ui.links[link.label] }}
        <i class="fa-solid fa-arrow-right" aria-hidden="true" />
      </router-link>
      <a
        v-else
        :href="link.href"
        class="project-link"
        target="_blank"
        rel="noopener noreferrer"
        data-simple-event="portfolio_link_click"
        :data-simple-event-platform="link.label"
        :data-simple-event-project="project.id"
      >
        <i v-if="link.label === 'source'" class="fa-brands fa-github" aria-hidden="true" />
        {{ ui.links[link.label] }}
        <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
        <span class="visually-hidden">({{ ui.externalLink }})</span>
      </a>
    </template>
  </div>
</template>

<style lang="scss" scoped>
@import '/src/scss/_theming.scss';

.project-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
}

.project-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  color: $primary;
  font-size: 0.85rem;
  font-weight: 700;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 3px solid $primary;
    outline-offset: 3px;
    border-radius: 3px;
  }

  .fa-arrow-up-right-from-square,
  .fa-arrow-right {
    font-size: 0.7rem;
  }
}
</style>
