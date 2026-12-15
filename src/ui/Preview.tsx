'use client'
import { useEffect, useRef } from 'react'
import {
  ArrowUpRight,
  ChevronRight,
  ChevronLeft,
  X,
  Box,
  Database,
  Cpu,
  Layers,
  AudioLines,
  ScanText,
} from 'lucide-react'
import Link from 'next/link'
import type { Model } from '@/payload-types'
import type { Section } from '@/lib/categories'
import { AccessLabel } from './AccessLabel'
import { ocrSlug } from '@/lib/lab'
import { isPages } from '@/lib/site'
export function Pipeline({ item }: { item: Model }) {
  const steps = [
    [Cpu, 'Base model', item.baseModel],
    [Database, 'Dataset', item.dataset],
    [Layers, 'Training', item.trainingMethod],
    [item.category === 'Audio' ? AudioLines : ScanText, 'Model', item.title],
  ] as const
  if (!item.trainingMethod && !item.baseModel) return null
  return (
    <div className="pipeline">
      {steps.map(
        ([Icon, label, value], i) =>
          value && (
            <div key={label} style={{ animationDelay: i * 100 + 'ms' }}>
              <Icon size={17} />
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ),
      )}
    </div>
  )
}
export function Preview({
  items,
  index,
  change,
  close,
  section,
}: {
  items: Model[]
  index: number
  change: (n: number) => void
  close: () => void
  section: Section
}) {
  const modal = useRef<HTMLDialogElement>(null)
  const item = items[index],
    cover = typeof item.cover === 'object' ? item.cover : null
  useEffect(() => {
    const el = modal.current!
    el.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = overflow
    }
  }, [])
  useEffect(() => {
    modal.current?.scrollTo(0, 0)
  }, [index])
  const cycle = (n: number) => change((index + n + items.length) % items.length)
  return (
    <dialog
      className="peek"
      ref={modal}
      aria-labelledby="peek-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === modal.current) close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') cycle(1)
        if (e.key === 'ArrowLeft') cycle(-1)
      }}
    >
      <div className="peek-in">
        <div className="peek-bar">
          Preview{' '}
          <span>
            {index + 1} / {items.length}
          </span>
          {items.length > 1 && (
            <>
              <button aria-label="Previous preview" onClick={() => cycle(-1)}>
                <ChevronLeft size={19} />
              </button>
              <button aria-label="Next preview" onClick={() => cycle(1)}>
                <ChevronRight size={19} />
              </button>
            </>
          )}
          <button onClick={close} aria-label="Close preview">
            <X size={19} />
          </button>
        </div>
        <div key={item.id} className="peek-content">
          <div className="peek-art">
            {cover?.url ? (
              <>
                <img className="backfill" src={cover.url} alt="" />
                <img className="art-main" src={cover.url} alt={cover.alt} />
              </>
            ) : (
              <Box size={80} />
            )}
            <div className="peek-scan" />
            {item.category === 'Audio' && (
              <div className="viz" aria-hidden>
                {Array.from({ length: 44 }, (_, i) => (
                  <i
                    key={i}
                    style={{ animationDelay: -((i * 37) % 11) / 11 + 's' }}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="peek-description">
            <div className="kind">
              {item.category}
              <AccessLabel tags={item.tags} />
            </div>
            <h2 id="peek-title" aria-live="polite">
              {item.title}
            </h2>
            <p>{item.summary}</p>
            <Pipeline item={item} />
            {item.benchmark && (
              <div className="mini-metric">{item.benchmark}</div>
            )}
            {item.tags?.includes('Private weights') && (
              <p className="private-note">
                ภาพประกอบการฝึก · แล็บยังไม่เปิดไฟล์โมเดลหรือผลทดสอบ
              </p>
            )}
            {!isPages && item.slug === ocrSlug && section === 'models' && (
              <Link className="btn orange" href="/ocr" onClick={close}>
                <ScanText size={17} />
                Try OCR
              </Link>
            )}
            <Link
              className={
                !isPages && item.slug === ocrSlug ? 'btn' : 'btn orange'
              }
              onClick={close}
              href={'/' + section + '/' + item.slug}
            >
              View details <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  )
}
