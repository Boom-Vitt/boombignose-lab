import {report} from '@/lib/report'
import {ocrSlug} from '@/lib/lab'
import {Benchmarks} from '@/ui/Benchmarks'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { settings, works } from '@/lib/content'
import { defaultAccent, defaultTitle, defaultIntro } from '@/lib/categories'
import { Archive } from '@/ui/Archive'
import { Stage } from '@/ui/Stage'
export default async function Home() {
  const [s, models, projects, hub] = await Promise.all([
    settings(),
    works('models'),
    works('projects'),report(),
  ])
  const featured = [...models].sort(
    (a, b) =>
      Number(!!b.featured) - Number(!!a.featured) ||
      (a.featured ? (a.order || 0) - (b.order || 0) : 0),
  )
  const board=models.some(m=>m.slug===ocrSlug)?hub?.board:null
  return (
    <>
      <section className="hero">
        <div className="copy">
          {board&&<a href="#benchmarks" className="signal"><span className="levels" aria-hidden="true"><i/><i/><i/><i/><i/></span>Thai OCR · {board.rows.length} models compared <ArrowDown size={14}/></a>}
          <h1>
            {s.title || defaultTitle}
            <br />
            <span>{s.accent || defaultAccent}<svg className="sketch" viewBox="0 0 240 22" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 17 Q72 1 237 5 Q137 7 42 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg></span>
          </h1>
          <p>{s.intro || defaultIntro}</p>
          <div className="buttons">
            <a className="btn orange" href="#archive">
              Explore models <ArrowDown size={19} />
            </a>
            {projects.length > 0 ? (
              <Link className="btn" href="/projects">
                View projects <ArrowUpRight size={19} />
              </Link>
            ) : (
              <a
                className="btn"
                href="https://huggingface.co/BoomBigNoseLab"
                rel="noreferrer"
                target="_blank"
              >
                Hugging Face <ArrowUpRight size={19} />
              </a>
            )}
          </div>
        </div>
        <Stage />
      </section>
      <Archive items={featured} section="models" home sync={hub?{checked:hub.checked,warnings:hub.warnings}:undefined}/>
      {board&&<Benchmarks board={board} stale={hub?.warnings.includes('OCR benchmark')}/>}
    </>
  )
}
