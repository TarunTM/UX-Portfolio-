import { fileURLToPath } from 'node:url'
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

// The page each address opens. Must match the routes in src/App.tsx and
// src/lib/caseStudyLoaders.ts; the build fails if a file is missing.
const PAGE_FILES: Record<string, string> = {
  '/': 'src/pages/ValorantLanding.tsx',
  '/work/quantel-ai': 'src/pages/valorant/QuantelCaseStudy.tsx',
  '/work/rizen': 'src/pages/valorant/RizenCaseStudy.tsx',
  '/work/sanctum': 'src/pages/valorant/SanctumCaseStudy.tsx',
  '/work/side-quests': 'src/pages/valorant/SideQuestsCaseStudy.tsx',
  '/work/adhd-planner': 'src/pages/valorant/PlannerCaseStudy.tsx',
}

// Pages are split into files of their own. Without help the browser only learns
// which one it needs after the main code has run, so a small script in
// index.html asks for it early, alongside the main code.
const pagePreloads: Plugin = {
  name: 'page-preloads',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html, { bundle }) => {
      const chunks = Object.values(bundle ?? {}).filter((file) => file.type === 'chunk')
      const filesOf = (page: string) => {
        const id = fileURLToPath(new URL(page, import.meta.url))
        const start = chunks.find((chunk) => chunk.facadeModuleId === id)
        if (!start) throw new Error(`page-preloads: no built file for ${page}`)
        const files = new Set<string>()
        const add = (name: string) => {
          const chunk = chunks.find((c) => c.fileName === name)
          if (!chunk || chunk.isEntry || files.has(name)) return
          files.add(name)
          chunk.viteMetadata?.importedCss.forEach((css) => files.add(css))
          chunk.imports.forEach(add)
        }
        add(start.fileName)
        // Those index.html already asks for are left out.
        return [...files].map((name) => `/${name}`).filter((href) => !html.includes(`"${href}"`))
      }
      const pages = Object.fromEntries(Object.entries(PAGE_FILES).map(([path, page]) => [path, filesOf(page)]))
      const script = `(${JSON.stringify(pages)}[location.pathname.replace(/(.)\\/$/, '$1')] || []).forEach(function (href) {
        var l = document.createElement('link');
        if (/\\.css$/.test(href)) { l.rel = 'preload'; l.as = 'style'; } else l.rel = 'modulepreload';
        l.crossOrigin = '';
        l.href = href;
        document.head.appendChild(l);
      });`
      const place = /<!-- page-preloads .*?-->/
      if (!place.test(html)) throw new Error('page-preloads: no place for it in index.html')
      return html.replace(place, () => `<script>${script}</script>`)
    },
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    siteUrlInHtml,
    pagePreloads,
  ],
  server: {
    host: true,
    allowedHosts: true,
  },
})
