const pages = {
  '/': {
    title: 'Nima Karimi | Team Lead and AI Engineering Consultant',
    description: 'Portfolio and résumé of Nima Karimi – Team Lead and AI Engineering Consultant specializing in Agentic AI, LangGraph, MCP, Go microservices, Vue & React Native.',
  },
  '/projects': {
    title: 'Projects & Creations | Nima Karimi',
    description: 'Things I\'ve built, problems I\'ve solved, and ideas I\'ve brought to life.',
  },
  '/about': {
    title: 'About Nima Karimi',
    description: 'Meet Nima Karimi, Team Lead and AI Engineering Consultant specializing in Agentic AI and software engineering.',
  },
  '/experience': {
    title: 'Professional Experience | Nima Karimi',
    description: 'An overview of my work experience and career journey.',
  },
  '/skills': {
    title: 'Skill Set | Nima Karimi',
    description: 'A diverse range of skills I\'ve built and refined over the years.',
  },
  '/education': {
    title: 'Educational Background | Nima Karimi',
    description: 'A glimpse into my academic trajectory and accomplishments.',
  },
  '/hobbies': {
    title: 'Hobbies & Interests | Nima Karimi',
    description: 'Explore Nima Karimi\'s hobbies, interests and spare-time activities.',
  },
  '/contact': {
    title: 'Contact Nima Karimi',
    description: 'Feel free to get in touch with me at any time if you have any questions!',
  },
  '/partners': {
    title: 'Business Partners | Nima Karimi',
    description: 'Partnership opportunities in Iran for European skincare products and medical and beauty equipment.',
  },
  '/downloader': {
    title: 'Video Downloader | Nima Karimi',
    description: 'Paste a YouTube or Instagram link and download it locally in the best quality.',
  },
  '/video-hotkeys-privacy': {
    title: 'Privacy Policy - Video Hotkeys | Nima Karimi',
    description: 'How the Video Hotkeys browser extension uses one local permission, makes zero network requests and collects no personal data.',
  },
}

export function getRouteMetadata(path) {
  const key = path.replace(/\/$/, '') || '/'
  const page = pages[key]
  if (page)
    return { ...page, url: `https://nimakarimi.me${key}` }
}
