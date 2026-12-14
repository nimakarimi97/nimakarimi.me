import { computed } from 'vue'
import { useData } from './data.js'

/**
 * @typedef {object} Project
 * @property {string} id
 * @property {string} slug
 * @property {string} emoji
 * @property {string[]} technologies
 * @property {string} [status]
 * @property {boolean} [featured]
 * @property {number} [featuredOrder]
 * @property {string} [logoUrl]
 * @property {boolean} [largeLogo]
 * @property {string} [faIcon]
 * @property {string} [thumbnail]
 * @property {{href: string, label: string, route?: boolean}[]} links
 * @property {{name: string, summary: string, overview?: string, motivation?: string, solution?: string, features?: string[], challenges?: string[], results?: string[]}} locales
 * @property {{src: string, locales: {caption: string}}[]} [screenshots]
 * @property {{id: string, locales: {title: string}}} category
 */

export function useProjects() {
  const data = useData()
  const section = computed(() => data.getSections().find(section => section.id === 'portfolio'))
  const ui = computed(() => section.value.content.locales)
  /** @type {import('vue').ComputedRef<Project[]>} */
  const projects = computed(() => section.value.content.subcategories
    .flatMap(category => (section.value.content.items[category.id] || [])
      .map(project => ({ ...project, category })))
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))
      || (a.featuredOrder ?? 1) - (b.featuredOrder ?? 1)))

  return { section, ui, projects }
}
