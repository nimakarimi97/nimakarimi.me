# Nima Karimi — Professional Portfolio

[![Live website](https://img.shields.io/badge/Live-nimakarimi.me-0A66C2?style=for-the-badge)](https://nimakarimi.me)
[![Vue](https://img.shields.io/badge/Vue-3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tests](https://img.shields.io/badge/Playwright-E2E-45BA4B?style=flat-square&logo=playwright&logoColor=white)](https://playwright.dev/)

A production portfolio and professional profile for **Nima Karimi**, AI Engineer. The website presents experience, education, skills, projects, publications, partners, and contact options in a polished, accessible, and responsive experience.

**Live platform:** [nimakarimi.me](https://nimakarimi.me)

---

## Purpose

This repository is the central source for Nima's professional presence. It is designed to:

- Communicate technical expertise and professional experience clearly.
- Showcase selected work, from software products to academic projects.
- Support direct career, partnership, and scheduling conversations.
- Provide localized content for English and Italian audiences.
- Present a fast, maintainable, and measurable web experience.

## Platform Highlights

- **Content-led architecture:** Professional information is stored in structured JSON, keeping presentation and editorial content separate.
- **Bilingual experience:** English and Italian localization with runtime language selection.
- **Responsive portfolio:** Desktop résumé layout and dedicated mobile section navigation.
- **Project discovery:** Category filters, featured projects, status labels, project detail views, and shareable direct URLs.
- **Professional presentation:** Experience timelines, education, skills, achievements, partners, and downloadable CV.
- **Accessibility:** Semantic structure, keyboard-accessible project dialogs and galleries, and responsive interaction patterns.
- **Performance:** Route- and feature-based code splitting, a cacheable Vue runtime chunk, minified assets, and local font delivery.
- **Legal and privacy information:** Dedicated privacy, terms, and copyright pages.

## Technology

| Area                  | Technology                              |
| --------------------- | --------------------------------------- |
| Application           | Vue 3 with Composition API              |
| Build and development | Vite                                    |
| Routing               | Vue Router                              |
| Styling               | SCSS and Bootstrap 5                    |
| UI components         | Bootstrap 5, Font Awesome               |
| Animation             | GSAP, Lenis, Scroll Reveal              |
| Data visualization    | Chart.js with `vue-chartjs`             |
| Testing               | Playwright                              |
| Code quality          | ESLint with the Antfu configuration     |
| Package management    | pnpm                                    |
| Deployment            | GitHub Pages with custom domain support |

## Repository Structure

```text
src/
  composables/       Shared data, localization, navigation, layout, and utility logic
  router/            Application routes and redirect behavior
  scss/              Global styles, variables, theming, and layout
  vue/
    components/      Reusable presentation components
    core/            Application shell and layout
    navigation/      Navigation and section controls
    pages/           Top-level page implementations
    sections/        Portfolio content sections

public/
  data/              Content, settings, profile information, and downloadable CV
  images/            Icons, portraits, partners, flags, and project assets
  robots.txt         Search crawler instructions
  sitemap.xml        Public URL index

e2e/                 Playwright end-to-end test suites
tools/downloader/    Downloader service and worker implementation
screenshots/          Preview assets
```

## Local Development

When adding Bootstrap utilities to templates or JSON content, update the class allowlist in `src/scss/_bootstrap-utilities.scss`. When adding Font Awesome icons, update the appropriate style list in `src/scss/_icons.scss` and run `python3 tools/subset-icon-fonts.py` with FontTools (`fonttools[woff]`) installed. Commit the updated WOFF2 subsets with the list. FontTools is only needed for regeneration, not for the site build.

### Prerequisites

- Node.js 18 or newer
- pnpm

### Setup

```bash
pnpm install
pnpm dev
```

The development server is available at `http://localhost:5173`.

To start Vite without opening a browser automatically:

```bash
pnpm dev -- --no-open
```

## Quality and Validation

Run the complete end-to-end suite:

```bash
pnpm test
```

Run a focused set of browser tests:

```bash
pnpm test e2e/projects.spec.ts e2e/navigation.spec.ts e2e/app.spec.ts
```

Run lint checks:

```bash
pnpm lint
```

Apply safe automatic lint fixes:

```bash
pnpm lint:fix
```

Create a production build:

```bash
pnpm build
pnpm preview
```

Before release, validate the focused browser tests, lint results, and production build together:

```bash
pnpm test e2e/projects.spec.ts e2e/navigation.spec.ts e2e/app.spec.ts
pnpm lint
pnpm build
```

## Content Management

Most public-facing content is data-driven and maintained under [`public/data/`](public/data/).

| File or directory   | Responsibility                                                                 |
| ------------------- | ------------------------------------------------------------------------------ |
| `settings.json`     | Supported languages and application feature flags                              |
| `strings.json`      | Shared interface labels and translations                                       |
| `info/profile.json` | Name, role, location, and contact channels                                     |
| `sections/*.json`   | Experience, education, skills, achievements, portfolio, and other page content |
| `NimaKarimiCV.pdf`  | Downloadable CV                                                                |

### Supported languages

Configured languages can be updated in [`public/data/settings.json`](public/data/settings.json):

```json
{
  "supportedLanguages": [
    { "name": "English", "id": "en", "flagUrl": "images/flags/en.png", "default": true },
    { "name": "Italiano", "id": "it", "flagUrl": "images/flags/it.png" }
  ]
}
```

Keep localized keys aligned across content files. Unsupported or missing translations should be treated as content defects, not silently replaced with fabricated text.

## Project Portfolio

Portfolio entries are maintained in [`public/data/sections/portfolio.json`](public/data/sections/portfolio.json).

```json
{
  "id": "example",
  "slug": "example",
  "emoji": "🛠️",
  "technologies": ["Vue 3"],
  "featured": true,
  "status": "published",
  "links": [],
  "locales": {
    "en": {
      "name": "Example",
      "summary": "A concise description of the project's purpose and outcome."
    },
    "it": {
      "name": "Esempio",
      "summary": "Una breve descrizione dello scopo e del risultato del progetto."
    }
  }
}
```

Content guidelines:

- Keep `id` and `slug` unique.
- Use `featured: true` selectively for work that represents the strongest professional value.
- Use a root-relative `logoUrl` or `thumbnail` for real project media; otherwise use `faIcon` or the emoji fallback.
- Do not invent screenshots or production outcomes.
- Add `overview`, `motivation`, `solution`, `features`, `challenges`, and `results` only when those details are accurate and available.
- Mark deprecated work with `status: "deprecated"` and preserve historical context.
- For external links, include only public, relevant, and maintained destinations.

Project URLs use the `/projects/:slug` route. `/portfolio` redirects to `/projects`.

## Experience Content

Entries in [`public/data/sections/experience.json`](public/data/sections/experience.json) are ordered by the content author. List each role and its `subItems` newest-first by start date to keep timelines consistent.

## Privacy and Third-Party Services

- Fonts are self-hosted through `@fontsource/*`; do not add Google Fonts or CDN font links.
- The Simple Analytics integration is cookieless.
- Personal data collection and third-party integrations must be documented accurately in the privacy page.
- Review consent and processor obligations before introducing session replay, heatmap, advertising, or other tracking technologies.

## Deployment

The production build is configured for GitHub Pages with a custom CNAME.

```bash
pnpm build
pnpm deploy
```

`pnpm build` runs Vite, then reads `public/sitemap.xml` from the build output.
Each listed path gets an `index.html` with its own title, description, canonical
URL and social tags. Vue still renders the body in the browser. When adding a
sitemap URL, add its metadata in `src/routeMetadata.js` as well.

The build also writes the original SPA shell to `dist/404.html` for unknown
paths. `pnpm deploy` copies `CNAME` into the output. To check HTTP statuses,
serve `dist/` without an SPA rewrite and follow directory redirects.

The canonical domain is [nimakarimi.me](https://nimakarimi.me).

## Browser Support

- Chrome and Edge, latest two major versions
- Firefox, latest two major versions
- Safari, latest two major versions
- Current iOS Safari and Chrome Mobile

## Contributing

This repository supports a personal professional platform. For a change:

1. Create a focused branch.
2. Keep content and implementation changes scoped to the relevant files.
3. Validate with the targeted Playwright suite, lint, and production build.
4. Use pull requests for review of substantive changes.

Report public issues only through the repository issue tracker. Do not include credentials, private information, or unpublished client data.

## Contact

- **Website:** [nimakarimi.me](https://nimakarimi.me)
- **Email:** [info@nimakarimi.me](mailto:info@nimakarimi.me)
- **LinkedIn:** [linkedin.com/in/nimakarimi97](https://www.linkedin.com/in/nimakarimi97/)
- **GitHub:** [github.com/nimakarimi97](https://github.com/nimakarimi97)

---

© 2026 Nima Karimi. All rights reserved.
