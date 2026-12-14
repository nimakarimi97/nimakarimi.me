<template>
  <nav class="legal-links" aria-label="Legal">
    <router-link to="/privacy">
      Privacy
    </router-link>
    <span aria-hidden="true">·</span>
    <router-link to="/terms">
      Terms
    </router-link>
    <span aria-hidden="true">·</span>
    <router-link to="/copyright">
      Copyright
    </router-link>
  </nav>
</template>

<style scoped>
.legal-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.25rem 0.5rem;
  font-size: 0.75rem;
  opacity: 0.8;
}

.legal-links a {
  color: inherit;
  text-decoration: underline;
}
</style>
