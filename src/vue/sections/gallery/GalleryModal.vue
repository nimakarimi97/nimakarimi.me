<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLenis } from '../../../composables/lenis.js'
import ProjectDetails from './ProjectDetails.vue'

defineProps({
  project: Object,
  ui: { type: Object, required: true },
})

const emit = defineEmits(['close'])
const route = useRoute()
const lenis = useLenis()
const dialog = ref(null)
let resumeScrolling = false

function display() {
  if (dialog.value.open)
    return
  resumeScrolling = Boolean(lenis.getLenis() && !lenis.getLenis().isStopped)
  if (resumeScrolling)
    lenis.stop()
  dialog.value.showModal()
}

function close() {
  if (!dialog.value?.open)
    return
  dialog.value.close()
  if (resumeScrolling) {
    lenis.start()
    resumeScrolling = false
  }
  emit('close')
}

function trapFocus(event) {
  if (event.key !== 'Tab')
    return
  const focusable = dialog.value.querySelectorAll('a[href], button:not([disabled])')
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(() => route.fullPath, close, { flush: 'sync' })

onBeforeUnmount(() => {
  close()
})

defineExpose({ display })
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="project-dialog"
      aria-labelledby="project-dialog-title"
      data-lenis-prevent
      @click.self="close"
      @cancel.prevent="close"
      @keydown="trapFocus"
    >
      <div v-if="project" class="project-dialog-content">
        <header class="project-dialog-header">
          <div>
            <h2 id="project-dialog-title">
              {{ project.locales.name }}
            </h2>
            <p>{{ project.locales.summary }}</p>
          </div>
          <button type="button" class="project-dialog-close" :aria-label="ui.close" autofocus @click="close">
            <i class="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </header>
        <ProjectDetails :project="project" :ui="ui" heading-tag="h3" />
      </div>
    </dialog>
  </Teleport>
</template>

<style lang="scss" scoped>
@import '/src/scss/_theming.scss';

.project-dialog {
  width: min(940px, calc(100% - 2rem));
  max-width: none;
  max-height: min(90vh, 900px);
  padding: 0;
  border: 0;
  border-radius: 16px;
  background: $light-1;
  color: $dark;
  box-shadow: 0 20px 70px rgba($dark, 0.35);
  overscroll-behavior: contain;

  &::backdrop {
    background: rgba($dark, 0.7);
  }
}

.project-dialog-content {
  padding: clamp(1.25rem, 3vw, 2.5rem);
}

.project-dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;

  h2 {
    margin-bottom: 0.5rem;
    font-family: $custom-subheadings-font-family;
    font-size: clamp(1.35rem, 3vw, 1.8rem);
  }

  p {
    margin: 0;
    color: $light-7;
  }
}

.project-dialog-close {
  flex: 0 0 44px;
  height: 44px;
  border: 1px solid $light-3;
  border-radius: 50%;
  background: $white;
  color: $dark;

  &:hover {
    color: $primary;
  }
}

.project-dialog :deep(a:focus-visible),
.project-dialog-close:focus-visible {
  outline: 3px solid $primary;
  outline-offset: 3px;
}
</style>
