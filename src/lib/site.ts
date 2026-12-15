// GitHub Pages serves the site below a repository path without a Node runtime.
export const siteBase = process.env.NEXT_PUBLIC_PAGES_BASE || ''
export const isPages = siteBase !== ''
