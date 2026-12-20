import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The site's own address, for the link-preview tags in index.html: chat apps
// such as WhatsApp only load a preview image from a full URL. Vercel sets
// VERCEL_PROJECT_PRODUCTION_URL (the project's production domain) on every
// build; SITE_URL overrides it. Locally it stays empty, so the paths are relative.
const siteUrl = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '')

const siteUrlInHtml: Plugin = {
  name: 'site-url-in-html',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replaceAll('__SITE_URL__', siteUrl),
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    siteUrlInHtml,
  ],
  server: {
    host: true,
    allowedHosts: true,
  },
})
