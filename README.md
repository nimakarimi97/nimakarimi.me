# Nima Karimi's Portfolio Website

A modern, responsive portfolio website showcasing professional experience, skills, education, and projects. Built with Vue 3, Vite, and Bootstrap, with multi-language support and comprehensive E2E testing.

**Live:** [nimakarimi.me](https://nimakarimi.me)

## Features

- 🌍 **Multi-language Support** - English and Italian with easy language switching
- 📱 **Fully Responsive** - Optimized for desktop, tablet, and mobile devices
- 🎨 **Modern UI** - Built with Bootstrap 5 and custom SCSS styling
- ⚡ **Fast & Optimized** - Vite-based build with code splitting and lazy loading
- 🧪 **Tested** - E2E tests with Playwright covering all major sections
- 📊 **Data-Driven** - Content managed through JSON files for easy updates
- 🔄 **Smooth Animations** - Scroll reveal animations and transitions
- 🌙 **Theme Support** - Customizable theming system
- 📸 **Projects & Creations** - Filterable project cards, featured work, and shareable detail pages
- 📝 **Contact Form** - Integrated contact functionality

## Tech Stack

- **Frontend Framework:** Vue 3
- **Build Tool:** Vite
- **Styling:** SCSS, Bootstrap 5
- **Icons:** Font Awesome
- **Charting:** Chart.js with Vue wrapper
- **Carousel:** Swiper
- **Routing:** Vue Router
- **Testing:** Playwright for E2E tests
- **Linting:** ESLint with Antfu config
- **Package Manager:** pnpm
- **Deployment:** GitHub Pages (with CNAME)

## Project Structure

```
src/
├── composables/          # Reusable Vue composables
│   ├── constants.js     # Constants and configuration
│   ├── data.js          # Data loading utilities
│   ├── language.js      # Language/i18n management
│   ├── layout.js        # Layout utilities
│   ├── navigation.js    # Navigation helpers
│   ├── scrollReveal.js  # Scroll animations
│   └── utils.js         # General utilities
├── router/              # Vue Router configuration
├── scss/                # Global styles
└── vue/                 # Vue components
    ├── components/      # Reusable UI components
    ├── core/            # Core layouts (App, Layout, etc.)
    ├── feedbacks/       # Loading/feedback components
    ├── navigation/      # Navigation components
    └── sections/        # Page sections (cover, skills, etc.)

public/data/            # Content data in JSON format
├── settings.json       # App configuration
├── strings.json        # Language strings
├── sections/           # Section-specific data
└── info/               # Profile and info data

e2e/                    # Playwright E2E tests
```

## Getting Started

### Prerequisites

- **Node.js** 16+ (recommend 18+)
- **pnpm** (or npm/yarn)

### Installation

```bash
# Install dependencies
pnpm install
```

### Development

```bash
# Start development server with auto-open
pnpm dev

# Or without auto-open
pnpm dev -- --no-open
```

The app will be available at `http://localhost:5173` by default.

On `/experience`, the company logo stays on the timeline rail while the name, role, and dates remain in a separate sticky header. The next employer replaces both as you scroll.

### Build

```bash
# Create production build
pnpm build

# Preview production build locally
pnpm preview
```

### Testing

```bash
# Run E2E tests
pnpm test

# Run tests with UI
pnpm test -- --ui

# Run tests in headed mode
pnpm test -- --headed
```

### Linting

```bash
# Check for linting errors
pnpm lint

# Fix linting errors automatically
pnpm lint:fix
```

## Deployment

The project is configured for GitHub Pages deployment:

```bash
# Build and prepare for deployment
pnpm build
pnpm deploy
```

The deployment script:

1. Builds the project
2. Copies the `CNAME` file to the dist folder (for custom domain)
3. Creates a `404.html` copy of `index.html` for SPA routing

## Configuration

### Supported Languages

Edit `public/data/settings.json` to configure:

- Supported languages
- Feature flags (preloader, contact form, etc.)
- Sidebar behavior

```json
{
  "supportedLanguages": [
    { "name": "English", "id": "en", "default": true },
    { "name": "Italiano", "id": "it" }
  ],
  "preloaderEnabled": false,
  "contactFormEnabled": false
}
```

### Content Management

All content is managed through JSON files in `public/data/`:

- `settings.json` - App configuration
- `strings.json` - UI text and translations
- `sections/*.json` - Section-specific content
- `info/*.json` - Profile information

In `sections/experience.json`, list each role's `subItems` newest-first by start date. They appear in the order written.

### Projects

Projects appear after Experience in the scrollable desktop résumé and as a separate
section on mobile. `/projects` opens that section; `/portfolio` redirects there.
Selecting a project opens an accessible popup without leaving the résumé; direct
project URLs at `/projects/:slug` remain available. The existing navigation entry
is reused, with English and Italian content loaded through the site's usual JSON localization.
Shared JSON and image URLs resolve against the app base so direct detail links
and refreshes work without moving or duplicating public assets.

To add a project, add one object to a category in
[`public/data/sections/portfolio.json`](public/data/sections/portfolio.json):

```json
{
  "id": "example",
  "slug": "example",
  "emoji": "🛠️",
  "technologies": ["Vue 3"],
  "links": [],
  "locales": {
    "en": { "name": "Example", "summary": "A short project description." },
    "it": { "name": "Esempio", "summary": "Una breve descrizione del progetto." }
  }
}
```

- Keep `id` and `slug` unique. New categories also need an entry in `subcategories`;
  filters only display categories with projects.
- Optional `featured: true` places a card first and adds a visual highlight.
  `featuredOrder` can prioritize featured cards; smaller values appear first.
- The All filter starts with six projects, featured first, and offers Show more / Show less; selecting a category shows all projects in that category.
- Optional `status` uses a key from the localized `statuses` map, such as
  `published`, `development`, `deprecated`, or `academic`.
- Use root-relative `logoUrl` for an icon, `faIcon` for a Font Awesome brand, or
  `thumbnail` for a genuine project image. The emoji is the fallback; missing
  images are reported to the console.
- Optional `largeLogo: true` enlarges a project's icon without cropping it.
  Do not invent screenshots.
- Optional localized `overview`, `motivation`, `solution`, `features`,
  `challenges`, and `results` populate detail sections. Omitted sections stay hidden.
- `screenshots` contains `{ "src": "/path.png", "locales": { "en": { "caption":
"Description" }, "it": { "caption": "Descrizione" } } }` objects. Images can be opened
  at full size using a keyboard-accessible link.
- Links use `{ "label": "source", "href": "https://github.com/owner/repo" }`;
  labels come from the localized `links` map. Add `route: true` only for internal
  Vue routes, not static sites or files. Omit private or unavailable source links.
- Deprecated projects remain visible as historical work, with a maintenance notice
  and explicitly labeled legacy links. Their tools are not removed or disabled.

The Instagram project's Go/PostgreSQL stack is owner-confirmed; its legacy page is
the export/snapshot tool, not a deployment of that full-stack version. The PDF
chatbot retains its fork attribution. Academic entries do not claim production use.
The bachelor's thesis, restaurant assistant, and coursework currently have no public
source/document links; their missing details are intentionally omitted.

Validate changes with `pnpm test e2e/projects.spec.ts e2e/navigation.spec.ts e2e/app.spec.ts`,
`pnpm build`, and `pnpm lint`.

### Privacy & Legal

- **Fonts** - Self-hosted via `@fontsource/*` (`src/fonts.js`). Do not add Google Fonts / CDN `<link>`s.
- **Legal pages** - `/privacy`, `/terms`, and `/copyright` are rendered by `src/vue/pages/legal/LegalPage.vue`. Contact details live in `src/composables/legal.js`.
- **Analytics** - Simple Analytics is cookieless and loads without a consent popup. Cloudflare Web Analytics has been removed. Assess consent requirements before adding any third-party script, session replay or heatmap tool, and list new services on the Privacy page.
- **Forms** - Keep the privacy notice and processor disclosures accurate when changing how personal data is collected or delivered.

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Optimizations

- **Code Splitting** - Vue, vendor, and dependencies in separate chunks
- **Lazy Loading** - Route-based code splitting
- **Asset Optimization** - Minification and compression
- **CSS-in-JS** - Scoped component styles
- **Image Optimization** - Responsive images in public folder

## Contributing

This is a personal portfolio website. For suggestions or bug reports, feel free to open an issue.

### Development Workflow

1. Create a feature branch
2. Make your changes
3. Run tests: `pnpm test`
4. Run linting: `pnpm lint:fix`
5. Test build: `pnpm build && pnpm preview`

## License

© 2024 Nima Karimi. All rights reserved.

## Contact

- **Website:** [nimakarimi.me](https://nimakarimi.me)
- **Email:** info@nimakarimi.me
- **LinkedIn:** [Visit Profile](https://nimakarimi.me/linkedin)
