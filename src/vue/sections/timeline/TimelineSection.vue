<script setup>
import { computed } from 'vue'
// import { useData } from '../../../composables/data.js'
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
// const data = useData()
const language = useLanguage()
const utils = useUtils()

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
    <ul class="timeline">
      <!-- Timeline Items -->
      <li
        v-for="item in orderedItems"
        :key="item.id"
        v-reveal
        class="timeline-item reveal-stagger"
      >
        <!-- Logo Wrapper -->
        <div
          class="timeline-item-logo"
          :class="{ 'timeline-item-logo-bg-primary': !(item.place && item.place.logoUrl) }"
        >
          <!-- If item has an image... -->
          <ImageView
            v-if="item.place && item.place.logoUrl"
            :src="item.place.logoUrl"
            :alt="item.place.locales.name"
            class="timeline-item-img img-fluid rounded-circle"
          />

          <!-- Fallback, use font awesome icon... -->
          <i
            v-else
            class="timeline-item-fa-icon"
            :class="item.place.faIcon ? item.place.faIcon : 'fa-solid fa-clock'"
          />
        </div>

        <!-- Item Content -->
        <div class="timeline-item-content">
          <!-- Item Header -->
          <div class="timeline-item-content-header">
            <!-- Title + Institution Flex Column -->
            <div class="flex-column-title">
              <h4
                class="timeline-item-title fw-bold"
                v-html="item.locales.title"
              />
              <h6 class="timeline-item-subtitle text-light-6 text-3">
                <i class="fa-solid fa-building me-2 ms-2" />
                <span>{{ item.place ? item.place.locales.name : '' }}</span>
              </h6>
            </div>

            <div class="flex-column-date">
              <!-- the calendar data badge  -->
              <Tags
                :items="_formatItemDate(item)"
                class="mt-1 me-1"
              />
            </div>
          </div>

          <!-- Item Body -->
          <div class="timeline-item-content-body mt-3">
            <p
              class="text-3 text-normal"
              v-html="item.locales.description"
            />
          </div>

          <!-- Nested Sub-Items (roles within a single place) -->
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

  .timeline-item-content-header {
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
}
</style>
