<script setup>
import { computed } from 'vue'
import { useLanguage } from '../../../composables/language.js'
import { useUtils } from '../../../composables/utils.js'
import ImageView from '../../components/ImageView.vue'
import SkillTags from '../../components/SkillTags.vue'
import Tags from '../../components/Tags.vue'
import TimelineSubItems from '../../components/TimelineSubItems.vue'
import SectionTemplate from '../_templates/SectionTemplate.vue'

const props = defineProps({
  sectionData: Object,
})
const language = useLanguage()
const utils = useUtils()

const isExperience = computed(() => props.sectionData?.id === 'experience')

/**
 * @return {object[]}
 */
const orderedItems = computed(() => {
  return utils.reverseArray(props.sectionData.content.items)
})

/**
 * @param {object} item
 * @return {[{faIcon: string, label: string}]}
 * @private
 */
function _formatItemDate(item) {
  const period = item.period
  const from = utils.localizeDate(period[0], language.getSelectedLanguage().id)
  const to = utils.localizeDate(period[1], language.getSelectedLanguage().id)

  return [
    {
      faIcon: 'fa-regular fa-calendar',
      label: `${from} <span class="me-1 ms-1">➔</span> ${to}`,
    },
  ]
}
</script>

<template>
  <SectionTemplate :section-data="props.sectionData">
    <!-- Timeline -->
    <ul
      class="timeline"
      :class="{ 'timeline-sticky': isExperience }"
    >
      <!-- Timeline Items -->
      <li
        v-for="item in orderedItems"
        :key="item.id"
        v-reveal
        class="timeline-item reveal-stagger"
      >
        <div class="timeline-item-rail">
          <div
            class="timeline-item-rail-logo"
            :class="{ 'experience-employer-logo': isExperience }"
          >
            <div
              class="timeline-item-logo"
              :class="{ 'timeline-item-logo-bg-primary': !item.place?.logoUrl }"
            >
              <ImageView
                v-if="item.place?.logoUrl"
                :src="item.place.logoUrl"
                :alt="isExperience ? '' : item.place.locales.name"
                class="timeline-item-img img-fluid rounded-circle"
              />
              <i
                v-else
                class="timeline-item-fa-icon"
                :class="item.place?.faIcon || 'fa-solid fa-clock'"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        <div
          class="timeline-item-content-header"
          :class="{ 'experience-employer-header': isExperience }"
        >
          <div class="timeline-item-heading timeline-item-content">
            <div class="flex-column-title">
              <h4 class="timeline-item-title fw-bold" v-html="item.locales.title" />
              <h6 class="timeline-item-subtitle text-3" :class="{ 'text-light-6': !isExperience }">
                <i class="fa-solid fa-building me-2 ms-2" aria-hidden="true" />
                <span>{{ item.place?.locales.name }}</span>
              </h6>
            </div>
            <div class="flex-column-date">
              <Tags :items="_formatItemDate(item)" class="mt-1 me-1" />
            </div>
          </div>
        </div>

        <!-- Item Content -->
        <div class="timeline-item-content">
          <div class="timeline-item-content-body mt-3">
            <p class="text-3 text-normal" v-html="item.locales.description" />
          </div>

          <TimelineSubItems
            v-if="item.subItems && item.subItems.length"
            :items="item.subItems"
            class="mt-3"
          />

          <div class="mt-2 pt-1 mt-md-3">
            <SkillTags v-if="item.skills" :skills="item.skills" />
          </div>
        </div>
      </li>

      <!-- Timeline Trailing Item -->
      <li class="timeline-item timeline-item-tail">
        <div class="timeline-item-logo" />
      </li>
    </ul>
  </SectionTemplate>
</template>

<style lang="scss" scoped>
@import '/src/scss/_theming.scss';

ul.timeline {
  --image-size: 100px;
  --image-border-size: 7px;
  --line-width: 3px;
  --vertical-spacing: 80px;
  --content-padding-top: 1rem;

  :deep(.experience-brand-logo) {
    height: 1em;
  }

  :deep(.skill-item .experience-brand-logo) {
    display: block;
    width: auto;
    height: 14px;
    margin: 0;
    background-color: transparent;
    filter: brightness(0) invert(1);
    padding: 0 0.15em;
  }

  :deep(.skill-item:has(.experience-brand-logo) > span) {
    display: flex;
    align-items: center;
    height: 20px;
    margin-top: -1.5px;
  }

  @include media-breakpoint-down(sm) {
    :deep(.skill-item .experience-brand-logo) {
      height: 11px;
    }

    :deep(.skill-item:has(.experience-brand-logo) > span) {
      height: 19px;
      margin-bottom: 1.5px;
    }
  }

  @include media-breakpoint-down(md) {
    --image-size: 75px;
    --vertical-spacing: 60px;
  }

  @include media-breakpoint-down(sm) {
    --image-size: 50px;
    --image-border-size: 5px;
    --vertical-spacing: 40px;
    --content-padding-top: 0.6rem;
  }

  position: relative;
  padding: 0;
  list-style: none;

  &:before {
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(var(--image-size) / 2 - var(--line-width) / 2);
    width: var(--line-width);
    content: '';
    background-color: $light-4;
  }

  .timeline-item {
    position: relative;
    min-height: var(--image-size);

    &:not(:last-child) {
      min-height: var(--image-size);
      margin-bottom: var(--vertical-spacing);
    }
  }

  .timeline-item-logo {
    display: inline-flex;
    justify-content: center;
    align-items: center;

    position: absolute;
    left: 0;
    width: var(--image-size);
    height: var(--image-size);
    z-index: 50;

    border: var(--image-border-size) solid $light-3;
    border-radius: 100%;
    background-color: $light-4;

    &-bg-primary {
      background-color: lighten($primary, 20%);
    }
  }

  .timeline-item-rail {
    position: absolute;
    inset: 0 auto 0 0;
    width: var(--image-size);
    z-index: 50;
    pointer-events: none;
  }

  .timeline-item-rail-logo {
    width: var(--image-size);
    height: var(--image-size);
  }

  .experience-employer-logo {
    position: sticky;
    top: var(--experience-sticky-top);

    .timeline-item-logo {
      border-color: rgba($white, 0.6);
      background-color: rgba($background-color, 0.65);
      box-shadow:
        0 8px 24px rgba($dark, 0.14),
        0 1px 3px rgba($dark, 0.1),
        inset 0 1px 1px rgba($white, 0.8);
      backdrop-filter: blur(18px) saturate(1.5);
      -webkit-backdrop-filter: blur(18px) saturate(1.5);
    }

    .timeline-item-logo-bg-primary {
      background-color: lighten($primary, 20%);
    }
  }

  .timeline-item-fa-icon {
    color: $white;
    font-size: calc(var(--image-size) / 2.5);
  }

  .timeline-item-tail {
    left: calc(var(--image-size) / 4);
    min-height: calc(var(--image-size) / 2);

    .timeline-item-logo {
      width: calc(var(--image-size) / 2);
      height: calc(var(--image-size) / 2);
      background-color: $light-4;
    }
  }

  .timeline-item-content {
    margin-left: calc(var(--image-size) + calc(var(--image-size) / 5));
  }

  .timeline-item-heading {
    display: flex;
    padding-top: var(--content-padding-top);

    .flex-column-texts {
      padding-right: 2rem;
    }

    .flex-column-date {
      margin-left: auto;
    }

    @include media-breakpoint-down(lg) {
      display: block;

      .flex-column-texts {
        padding-right: 0;
      }
    }
  }

  &.timeline-sticky {
    --experience-sticky-top: 0px;

    // Clears the fixed mobile nav pills.
    @include media-breakpoint-down($navigation-sidebar-breakpoint) {
      --experience-sticky-top: max(min(50px, 10vh), 38px);
    }

    @include media-breakpoint-down(sm) {
      --experience-sticky-top: max(min(45px, 7.5vh), 38px);
    }

    // Keep the spacing inside each employer so the next bar pushes the previous one out.
    .timeline-item:not(:last-child) {
      margin-bottom: 0;

      > .timeline-item-content {
        padding-bottom: var(--vertical-spacing);
      }
    }
  }

  .experience-employer-header {
    @include glass-card;

    position: sticky;
    top: var(--experience-sticky-top);
    z-index: 40;
    margin-left: calc(var(--image-size) + calc(var(--image-size) / 5) - 0.75rem);
    margin-right: -0.75rem;
    padding: var(--content-padding-top) 0.75rem 0.75rem;
    .timeline-item-title,
    .timeline-item-subtitle {
      color: #1d1d1f;
    }

    .timeline-item-heading {
      margin-left: 0;
      padding-top: 0;
    }

    .timeline-item-subtitle {
      font-family: $custom-subheadings-font-family;
      font-size: 0.875rem;
      font-weight: 700;
    }

    @include media-breakpoint-down(sm) {
      padding-bottom: 0.6rem;

      .timeline-item-title {
        font-size: 1.05rem;
        margin-bottom: 0.2rem;
      }

      .timeline-item-subtitle {
        margin-bottom: 0.35rem;
      }
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    .experience-employer-logo .timeline-item-logo:not(.timeline-item-logo-bg-primary) {
      background-color: $background-color;
    }
  }
}
</style>
