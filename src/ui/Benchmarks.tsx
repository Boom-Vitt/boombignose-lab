'use client'
import { useState } from 'react'
import { ArrowDown, ArrowUpRight, ChartNoAxesCombined } from 'lucide-react'
import { labUrl, ocrSlug, type Board } from '@/lib/lab'
import { useScrollEntrance } from './useScrollEntrance'
const metrics = [
  {
    id: 'cer',
    label: 'CER',
    size: 150,
    description: 'อัตราความผิดพลาดระดับตัวอักษร',
  },
  {
    id: 'wer',
    label: 'WER',
    size: 150,
    description: 'อัตราความผิดพลาดระดับคำ ตัดคำภาษาไทยด้วย PyThaiNLP',
  },
  {
    id: 'clean',
    label: 'Clean-ref',
    size: 83,
    description: 'CER หลังแยกภาพที่มีคำตอบอ้างอิงเพียงบางส่วนออก',
  },
  {
    id: 'full',
    label: 'Full test',
    size: 444,
    description: 'CER บนชุดทดสอบเต็ม เฉพาะรุ่นที่มีผลรายงาน',
  },
  {
    id: 'source',
    label: 'By source',
    size: 150,
    description: 'CER แยกตามแหล่งภาพ เปรียบเทียบกับ dots.mocr ก่อนฝึกเพิ่ม',
  },
] as const
export function Benchmarks({
  board,
  compact = false,
  stale = false,
}: {
  board: Board
  compact?: boolean
  stale?: boolean
}) {
  const [view, select] = useState(0)
  const metric = metrics[view === 4 && !board.bySource.length ? 0 : view],
    key = metric.id
  const bench = useScrollEntrance(
    '.bench-title, .bench-note, .selector, .plot-row',
    board.revision + key,
  )
  const series =
    key === 'source'
      ? board.bySource.map((r) => ({
          label: r.name,
          value: r.adapter,
          base: r.base,
          ours: true,
        }))
      : board.rows
          .flatMap((r) =>
            r[key] == null
              ? []
              : [{ label: r.name, value: r[key], ours: r.ours, base: null }],
          )
          .sort((a, b) => a.value - b.value)
  const max = Math.max(0.0001, ...series.flatMap((r) => [r.value, r.base || 0]))
  const rank = series.findIndex((r) => r.ours) + 1
  const active = series.find((r) => r.ours)
  const base = series.find((r) => r.label === 'dots.mocr baseline')
  const diff = active && base ? active.value - base.value : undefined
  function line(n: number, orange: boolean) {
    return (
      <div className={'bar-line ' + (orange ? 'ours' : '')}>
        <div>
          <i style={{ width: (100 * n) / max + '%' }} />
        </div>
        <strong>{n.toFixed(4)}</strong>
      </div>
    )
  }
  return (
    <section
      id="benchmarks"
      ref={bench}
      className={'bench ' + (compact ? 'compact' : '')}
      aria-label="Thai OCR benchmarks"
    >
      <div className="bench-title">
        <h2>
          Benchmarks<span>.</span>
        </h2>
        <a
          target="_blank"
          rel="noreferrer"
          href={
            labUrl + '/' + ocrSlug + '/blob/' + board.revision + '/README.md'
          }
        >
          Model card <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="bench-grid">
        <div className="bench-note">
          <div className="kind">
            <ChartNoAxesCombined size={19} /> Thai OCR LoRA
          </div>
          <div className="bench-number" key={key}>
            {key === 'source'
              ? series.length
              : (active?.value.toFixed(4) ?? '—')}
          </div>
          <div aria-live="polite">
            {key === 'source'
              ? 'แหล่งภาพ'
              : rank
                ? 'อันดับ ' + rank + ' จาก ' + series.length + ' รุ่น'
                : 'ไม่มีผลทดสอบ'}{' '}
            · {metric.size} ภาพ
          </div>
          <p>{metric.description}</p>
          {diff !== undefined && (
            <p>
              เทียบกับโมเดลฐาน{' '}
              {diff === 0
                ? 'เท่ากัน'
                : (diff < 0 ? 'ลดลง ' : 'เพิ่มขึ้น ') + Math.abs(diff).toFixed(4)}
            </p>
          )}
          <div className="metric-hint">
            <ArrowDown size={16} /> ค่ายิ่งต่ำยิ่งดี
          </div>
        </div>
        <div className="bench-chart">
          <div className="selector">
            {metrics.map((m, i) =>
              m.id === 'source' && !board.bySource.length ? null : (
                <button
                  key={m.id}
                  aria-pressed={i === view}
                  onClick={() => select(i)}
                >
                  {m.label}
                </button>
              ),
            )}
          </div>
          {key === 'source' && (
            <div className="legend">
              <span>Thai OCR LoRA</span> / dots.mocr baseline
            </div>
          )}
          <div key={key} className="plot">
            {series.map((r, i) => (
              <div
                className={'plot-row ' + (r.ours ? 'highlight' : '')}
                key={r.label}
                style={{ animationDelay: i * 40 + 'ms' }}
              >
                <span>{r.label}</span>
                <div>
                  {line(r.value, r.ours)}
                  {r.base !== null && line(r.base, false)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="fineprint">
        {stale ? 'แสดงชุดข้อมูลล่าสุดที่อ่านได้ · ' : ''}ผลจากการ์ดโมเดลของแล็บ ·{' '}
        {key === 'source'
          ? 'เปรียบเทียบกับโมเดลฐานในชุดย่อยเดียวกัน แถบสีส้มคือรุ่นที่ฝึกเพิ่ม สีน้ำเงินคือรุ่นฐาน'
          : 'ใช้ค่าตามตารางหลัก วิธีถอดข้อความและการลบข้อความซ้ำต่างกันในแต่ละรุ่น ค่าเกิน 1 เกิดได้เมื่อมีข้อความเกินจากต้นฉบับ'}
      </p>
    </section>
  )
}
