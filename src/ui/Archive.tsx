'use client'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { Playground } from './Playground'
import { ocrSlug } from '@/lib/lab'
import { Preview } from './Preview'
import { Sync } from './Sync'
import { useScrollEntrance } from './useScrollEntrance'
import { AccessLabel } from './AccessLabel'
import {
  Eye,
  Search,
  ArrowUpRight,
  LayoutGrid,
  List,
  Box,
  ImageIcon,
  AudioLines,
  Video,
  MessageSquareText,
  Blocks,
  X,
} from 'lucide-react'
import { categories, type Section } from '@/lib/categories'
import type { Model } from '@/payload-types'
const icons = {
  Vision: ImageIcon,
  Language: MessageSquareText,
  Audio: AudioLines,
  Video,
  '3D': Box,
  Tools: Blocks,
}
export function Archive({
  items,
  section,
  home = false,
  sync,
}: {
  items: Model[]
  section: Section
  home?: boolean
  sync?: { checked: string; warnings: string[] }
}) {
  const [q, query] = useState(''),
    [filter, set] = useState('All'),
    [list, view] = useState(false)
  const [selected, open] = useState<number | null>(null)
  const search = useRef<HTMLInputElement>(null)
  const results = items.filter(
    (item) =>
      (filter === 'All' || filter === item.category) &&
      [
        item.title,
        item.slug,
        item.dataset,
        item.trainingMethod,
        item.summary,
        item.category,
        item.baseModel,
        ...(item.tags || []),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  )
  const filters = [
    'All',
    ...categories.filter((cat) => items.some((x) => x.category === cat)),
  ]
  const name = section === 'models' ? 'Model archive' : 'Projects'
  const archive = useScrollEntrance(
    '.tools, .filters, .work, .playground',
    [list, filter, q, ...results.map((m) => m.id)].join('|'),
  )
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        selected === null &&
        e.key === '/' &&
        !e.ctrlKey &&
        !e.metaKey &&
        document.activeElement?.tagName !== 'INPUT' &&
        search.current
      ) {
        e.preventDefault()
        search.current.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [selected])
  const Heading = home ? 'h2' : 'h1'
  return (
    <section
      ref={archive}
      className={'archive ' + (home ? '' : 'standalone')}
      id="archive"
    >
      <div className="tools">
        <Heading>
          {name}
          <span>.</span>
        </Heading>
        <div className="actions">
          <label className="search">
            <Search size={18} />
            <input
              ref={search}
              aria-label={'Search ' + section}
              value={q}
              onChange={(e) => query(e.target.value)}
              placeholder={'Search ' + section + '...'}
              onKeyDown={(e) => {
                if (e.key === 'Escape') query('')
              }}
            />
            {q ? (
              <button aria-label="Clear search" onClick={() => query('')}>
                <X size={16} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </label>
          <div className="mode">
            {[LayoutGrid, List].map((I, i) => (
              <button
                key={i}
                aria-pressed={Boolean(i) === list}
                aria-label={i ? 'List view' : 'Grid view'}
                onClick={() => view(Boolean(i))}
              >
                <I size={19} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="filters">
        {filters.map((f) => (
          <button key={f} onClick={() => set(f)} aria-pressed={f === filter}>
            {f}
            {f === 'All' && <span>{items.length}</span>}
          </button>
        ))}
        {sync && <Sync {...sync} />}
      </div>
      <div className={'tiles ' + (list ? 'rows' : '')}>
        {results.map((m, index) => {
          const Icon = icons[m.category]
          const cover = typeof m.cover === 'object' && m.cover?.url
          return (
            <article
              className="work"
              key={m.id}
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse') return
                const el = e.currentTarget,
                  r = el.getBoundingClientRect()
                el.style.setProperty(
                  '--mx',
                  ((e.clientX - r.left) * 100) / r.width + '%',
                )
                el.style.setProperty(
                  '--my',
                  ((e.clientY - r.top) * 100) / r.height + '%',
                )
              }}
            >
              <Link className="work-link" href={'/' + section + '/' + m.slug}>
                <div className="photo">
                  {cover ? (
                    <img
                      src={cover}
                      alt={
                        typeof m.cover === 'object'
                          ? m.cover?.alt || m.title
                          : m.title
                      }
                    />
                  ) : (
                    <Icon size={60} />
                  )}
                </div>
                <div className="meta">
                  <div className="kind">
                    <Icon size={15} />
                    {m.category}
                    <AccessLabel tags={m.tags} />
                    {m.version && <span>v{m.version}</span>}
                  </div>
                  <h3>
                    {m.title}
                    <ArrowUpRight size={21} />
                  </h3>
                  <p>{m.summary}</p>
                </div>
              </Link>
              <button
                className="quick"
                aria-label={'Preview ' + m.title}
                onClick={() => open(index)}
              >
                <Eye size={16} />
                <span>Preview</span>
              </button>
            </article>
          )
        })}
        {section === 'models' &&
          !list &&
          !q &&
          filter === 'All' &&
          results.some((m) => m.slug === ocrSlug) && <Playground />}
      </div>
      {selected !== null && results[selected] && (
        <Preview
          items={results}
          section={section}
          index={selected}
          close={() => open(null)}
          change={open}
        />
      )}
      {!results.length && (
        <div className="empty">
          {items.length ? (
            <>
              <p>ไม่พบผลงานที่ตรงกับการค้นหา</p>
              <button
                onClick={() => {
                  query('')
                  set('All')
                }}
              >
                ล้างตัวกรอง
              </button>
            </>
          ) : (
            <p>ยังไม่มีผลงานที่เผยแพร่</p>
          )}
        </div>
      )}
      {items[0]?.id < 0 && <p className="demo">ข้อมูลตัวอย่างสำหรับพรีวิวในเครื่อง</p>}
    </section>
  )
}
