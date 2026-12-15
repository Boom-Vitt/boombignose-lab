import { settings } from '@/lib/content'
import { siteBase } from '@/lib/site'
import { ArrowUpRight } from 'lucide-react'
export const metadata = { title: 'About' }
export default async function Page() {
  const s = await settings()
  return (
    <section className="hero about">
      <div className="copy">
        <h1>
          About the lab<span>.</span>
        </h1>
        <p>{s.about}</p>
        <div className="buttons">
          {[
            ...(s.github ? [{ label: 'GitHub', url: s.github }] : []),
            ...(s.social || []),
          ].map((l) => (
            <a className="btn" href={l.url} key={l.url}>
              {l.label}
              <ArrowUpRight size={17} />
            </a>
          ))}
        </div>
      </div>
      <img src={siteBase + '/bot.webp'} alt="NoseBot" />
    </section>
  )
}
