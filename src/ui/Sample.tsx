'use client'
import { useState, useRef, useEffect } from 'react'
import type { Model } from '@/payload-types'
import { Check, Copy, Pause, Play } from 'lucide-react'
import dynamic from 'next/dynamic'
const ThreeViewer = dynamic(() => import('./Viewer'), {
  ssr: false,
  loading: () => <p>กำลังเปิดโมเดล…</p>,
})
type Example = NonNullable<Model['examples']>[number]
function Text({ text, label }: { text: string; label: string }) {
  const [copied, set] = useState(false)
  return (
    <div className="text-block">
      <div className="kind">
        {label}
        <button
          aria-label={'Copy ' + label}
          onClick={async () => {
            await navigator.clipboard.writeText(text)
            set(true)
            setTimeout(() => set(false), 1600)
          }}
        >
          {copied ? <Check size={17} /> : <Copy size={17} />}
        </button>
      </div>
      <p>{text}</p>
    </div>
  )
}
function Audio({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, play] = useState(false),
    [current, tick] = useState(0),
    [duration, length] = useState(0),
    [bars, draw] = useState<number[]>([]),
    [error, fail] = useState(false)
  useEffect(() => {
    const ctrl = new AbortController()
    async function waveform() {
      const data = await fetch(src, { signal: ctrl.signal }).then((r) =>
        r.arrayBuffer(),
      )
      const decoded = await new OfflineAudioContext(
        1,
        1,
        16000,
      ).decodeAudioData(data)
      const samples = decoded.getChannelData(0),
        width = Math.max(1, Math.floor(samples.length / 106))
      const levels = Array.from({ length: 106 }, (_, i) => {
        let peak = 0
        for (
          let j = i * width;
          j < (i + 1) * width && j < samples.length;
          j += 4
        )
          peak = Math.max(peak, Math.abs(samples[j]))
        return peak
      })
      const max = Math.max(...levels, 0.001)
      draw(levels.map((v) => Math.sqrt(v / max) * 95))
    }
    waveform().catch(() => draw([]))
    return () => ctrl.abort()
  }, [src])
  const time = (n: number) =>
    Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0')
  return (
    <div className="player">
      <audio
        ref={audio}
        src={src}
        onPlay={() => play(true)}
        onPause={() => play(false)}
        onError={() => fail(true)}
        onLoadedMetadata={(e) => length(e.currentTarget.duration)}
        onTimeUpdate={(e) => tick(e.currentTarget.currentTime)}
      />
      <button
        aria-label={playing ? 'Pause audio' : 'Play audio'}
        onClick={() =>
          playing
            ? audio.current?.pause()
            : audio.current?.play().catch(() => fail(true))
        }
      >
        {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
      </button>
      {error ? (
        <p>ไม่สามารถเล่นเสียงได้</p>
      ) : (
        <>
          <div className="waveform">
            {(bars.length ? bars : Array(106).fill(5)).map((v, i) => (
              <i
                key={i}
                style={{
                  height: Math.max(4, v) + '%',
                  background:
                    i < (106 * current) / duration ? '#ff7619' : '#7284a5',
                }}
              />
            ))}
            <input
              aria-label="Audio position"
              type="range"
              value={current}
              max={duration}
              step=".01"
              onChange={(e) => {
                tick(+e.target.value)
                audio.current!.currentTime = +e.target.value
              }}
            />
          </div>
          <span>
            {time(current)} / {time(duration)}
          </span>
        </>
      )}
    </div>
  )
}
export function Sample({
  example,
  cover,
}: {
  example: Example
  cover?: string | null
}) {
  const [position, change] = useState(48)
  const file = typeof example.asset === 'object' ? example.asset : null
  const before = typeof example.before === 'object' ? example.before?.url : null
  const src = file?.url,
    type = file?.mimeType || ''
  return (
    <section className="sample">
      {src &&
        (type.startsWith('audio/') ? (
          <>
            {cover && <img className="cover" alt="" src={cover} />}
            <Audio src={src} />
          </>
        ) : type.startsWith('video/') ? (
          <video
            controls
            preload="metadata"
            playsInline
            poster={cover || undefined}
            src={src}
          />
        ) : /\.gl(tf|b)$/i.test(file?.filename || '') ? (
          <ThreeViewer src={src} />
        ) : (
          <div className="compare">
            <img className="cover" src={src} alt={file?.alt} />
            {before && (
              <>
                <img
                  className="before"
                  src={before}
                  alt="Before"
                  style={{ clipPath: 'inset(0 ' + (100 - position) + '% 0 0)' }}
                />
                <div style={{ left: position + '%' }} />
                <input
                  type="range"
                  aria-label="Compare before and after"
                  value={position}
                  onChange={(e) => change(+e.target.value)}
                />
              </>
            )}
          </div>
        ))}
      {example.caption && <small>{example.caption}</small>}
      {example.input && <Text label="Input" text={example.input} />}
      {example.output && <Text label="Output" text={example.output} />}
    </section>
  )
}
