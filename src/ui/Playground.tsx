'use client'
import { useState } from 'react'
import { RotateCcw, ScanText } from 'lucide-react'
import { compareText } from '@/lib/cer'
const original = 'วันนี้มีนัดเวลา 10.30 น.'
const sample = 'วันนี้มีนัดเวลา 10.38 น.'
export function Playground() {
  const [ref, setRef] = useState(original),
    [text, setText] = useState(sample)
  const result = compareText(ref, text)
  return (
    <section className="playground" aria-label="CER playground">
      <div className="play-top">
        <ScanText color="#ff914d" />
        <h3>CER playground</h3>
        <button
          aria-label="Reset example"
          onClick={() => {
            setRef(original)
            setText(sample)
          }}
        >
          <RotateCcw size={17} />
        </button>
      </div>
      <p>ลองแก้ข้อความเพื่อวัดความผิดพลาดระดับตัวอักษรในเบราว์เซอร์</p>
      <div className="play-body">
        <div>
          <label>
            ข้อความต้นฉบับ
            <input
              maxLength={300}
              value={ref}
              onChange={(e) => setRef(e.target.value)}
            />
          </label>
          <label>
            ข้อความที่ต้องการตรวจ
            <input
              maxLength={300}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </label>
        </div>
        <div className="play-score" aria-live="polite">
          <span>CER</span>
          <strong key={result.rate}>{result.rate?.toFixed(4) ?? '—'}</strong>
          <span>
            {result.count
              ? result.edits + ' / ' + result.count + ' ตัวอักษร'
              : 'ใส่ข้อความต้นฉบับ'}
          </span>
          <div className="ticks">
            {Array.from({ length: 30 }, (_, i) => (
              <i
                key={i}
                className={i / 30 < (result.rate ?? 0) ? 'filled' : ''}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="play-bottom">
        <span>
          แทนที่ {result.changed}　 เพิ่ม {result.added}　 ขาด {result.removed}
        </span>
        <small>ตัวอย่างคำนวณ · ไม่ได้รันโมเดล</small>
      </div>
    </section>
  )
}
