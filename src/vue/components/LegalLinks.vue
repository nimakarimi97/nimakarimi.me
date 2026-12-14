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
  padding-bottom: 0.5rem;
}

.legal-links a {
  display: inline-block;
  padding: 0.1rem 0.1rem;
  border-radius: 0.2rem;
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 0.2em;
  transition:
    color 150ms ease,
    background-color 150ms ease,
    text-decoration-thickness 150ms ease;
}

.legal-links a:hover,
.legal-links a:focus-visible {
  color: var(--legal-link-hover-color, #fff);
  background-color: var(--legal-link-hover-background, #495057);
  text-decoration-thickness: 2px;
}

.legal-links a:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .legal-links a {
    transition: none;
  }
}
</style>
