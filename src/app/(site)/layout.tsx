import {report} from '@/lib/report'
import {ocrSlug} from '@/lib/lab'
import {isPages, siteBase} from '@/lib/site'
import './site.css'
import './motion.css'
import '@fontsource/ibm-plex-sans-thai/thai-400.css'
import '@fontsource/ibm-plex-sans-thai/thai-600.css'
import { settings,works } from '@/lib/content'
import { Brand, Nav } from '@/ui/Nav'
import { ArrowUp } from 'lucide-react'
export const dynamic = 'error'
export const metadata = {
  title: {
    default: 'BoomBigNose Lab — AI models & projects',
    template: '%s · BoomBigNose Lab',
  },
  icons: { icon: siteBase + '/mark.svg' },
}
export default async function Layout({
  children,
}: {
  children: React.ReactNode
}) {
  const [s,hub,models]=await Promise.all([settings(),report(),works('models')])
  const logo = typeof s.logo === 'object' ? s.logo?.url : null
  return (
    <html lang="th" data-scroll-behavior="smooth">
      <body id="top">
        <Nav hasOCR={!isPages && models.some(m=>m.slug===ocrSlug)} hasBoard={!!hub?.board&&models.some(m=>m.slug===ocrSlug)} logo={logo} github={s.github} />
        <main className="wrap">{children}</main>
        <footer className="wrap">
          <Brand logo={logo} />
          <div className="flex items-center gap-5">
            {s.social?.map((l) => (
              <a href={l.url} key={l.id}>
                {l.label}
              </a>
            ))}
            <a href="#top" aria-label="Back to top">
              <ArrowUp size={21} />
            </a>
          </div>
        </footer>
      </body>
    </html>
  )
}
