import {report} from '@/lib/report'
import {ocrSlug} from '@/lib/lab'
import {isPages} from '@/lib/site'
import {Benchmarks} from '@/ui/Benchmarks'
import {Pipeline} from '@/ui/Preview'
import {AccessLabel} from '@/ui/AccessLabel'
import { getWork, works } from '@/lib/content'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, ScanText } from 'lucide-react'
import { Sample } from '@/ui/Sample'
type Props = {
  params: Promise<{ section: string; slug: string }>
  searchParams: Promise<{ preview?: string }>
}
export async function generateMetadata({ params }: Props) {
  const { section, slug } = await params
  if (section !== 'models' && section !== 'projects') return {}
  const doc = await getWork(section, slug)
  return { title: doc?.title || 'Preview', description: doc?.summary }
}
export default async function Detail({ params, searchParams }: Props) {
  const { section, slug } = await params
  if (section !== 'models' && section !== 'projects') notFound()
  const preview = isPages ? undefined : (await searchParams).preview
  const tryOCR = !isPages && slug === ocrSlug && section === 'models'
  const doc = await getWork(section, slug, preview)
  if (!doc) notFound()
  const cover = typeof doc.cover === 'object' ? doc.cover : null
  const hub=section==='models'?await report():null
  const info=hub?.models[slug]
  const board=slug===ocrSlug?hub?.board:null
  const fields = [
    ['HF updated',info?.lastModified?new Date(info.lastModified).toLocaleDateString('en-GB',{timeZone:'Asia/Bangkok'}):null],
    ['Downloads · 30d',info?.downloads?.toLocaleString('en-US')],
    ['Likes',info?.likes?.toLocaleString('en-US')],
    ['Version', doc.version],
    ['Base model', doc.baseModel],
    ['Training', doc.trainingMethod],
    ['Parameters', doc.parameters],
    ['Dataset', doc.dataset],
    ['Benchmark', doc.benchmark],
    ['License', doc.license],
    [
      'Released',
      doc.releaseDate
        ? new Date(doc.releaseDate).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'Asia/Bangkok',
          })
        : null,
    ],
  ]
  const samples = doc.examples || []
  const mainExample = samples.find(
    (e) => typeof e.asset === 'object' && e.asset?.url,
  )
  return (
    <article className="detail">
      <Link className="back" href={'/' + section}>
        <ArrowLeft size={18} /> All {section}
      </Link>
      <div className="work-layout">
        <aside>
          <div className="kind">
            {doc.category}
            <AccessLabel tags={doc.tags}/>
            {doc.id < 0 ? ' / Demo' : preview ? ' / Draft preview' : ''}
          </div>
          <h1>
            {doc.title || 'Untitled'}
            <span>.</span>
          </h1>
          <p>{doc.summary}</p>
          <div className="tags">
            {doc.tags?.filter(t=>!['Private weights','Public weights'].includes(t)).map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          {doc.id < 0 && <p className="demo">ผลงานสมมติและสื่อตัวอย่างสำหรับพรีวิว</p>}
          {(!!doc.links?.length || tryOCR) && (
            <div className="buttons">
              {tryOCR && <Link href="/ocr" className="btn orange"><ScanText size={18}/>Try OCR</Link>}
              {doc.links?.map((l, i) => (
                <a
                  className={'btn ' + (i === 0 && !tryOCR ? 'orange' : '')}
                  href={l.url}
                  key={l.id}
                  target="_blank"
                  rel="noreferrer"
                >
                  {l.label}
                  <ArrowUpRight size={18} />
                </a>
              ))}
            </div>
          )}
          <dl>
            {fields.map(([label, value]) =>
              value ? (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ) : null,
            )}
          </dl>
        </aside>
        <div className="samples">
          {cover?.url && !mainExample && (
            <img className="cover" src={cover.url} alt={cover.alt} />
          )}
          {section==='models'&&<Pipeline item={doc}/>}
          {board&&<Benchmarks board={board} compact stale={hub?.warnings.includes('OCR benchmark')}/>}
          {doc.details && <p>{doc.details}</p>}
          {samples.map((e, i) => (
            <Sample key={e.id || i} example={e} cover={cover?.url} />
          ))}
        </div>
      </div>
    </article>
  )
}

export async function generateStaticParams() {
 const [models,projects]=await Promise.all([works('models'),works('projects')])
 return [...models.map(m=>({section:'models',slug:m.slug})),...projects.map(m=>({section:'projects',slug:m.slug}))]
}
