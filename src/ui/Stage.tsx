'use client'
import { useEffect, useRef, useState } from 'react'
import { siteBase } from '@/lib/site'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
const captions = [
  'NoseBot is online.',
  'Training neural network...',
  'Tokenizing text...',
  'Synthesizing audio...',
  'Generating image...',
]
type Scene = ReturnType<typeof import('./scene').mount>
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null),
    scene = useRef<Scene | null>(null)
  const [ready, setReady] = useState(false),
    [paused, setPaused] = useState(false),
    [index, setIndex] = useState(0),
    [label, setLabel] = useState(captions[0])
  useEffect(() => {
    const el = canvas.current!,
      reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let live = true
    function stop() {
      scene.current?.dispose()
      scene.current = null
      setReady(false)
      setIndex(0)
      setLabel(captions[0])
      setPaused(false)
    }
    function init() {
      if (reduce.matches) {
        stop()
        return
      }
      import('./scene')
        .then(({ mount }) => {
          if (
            live &&
            !reduce.matches &&
            !scene.current &&
            el.getContext('webgl2', {
              alpha: true,
              antialias: true,
              powerPreference: 'high-performance',
            })
          ) {
            scene.current = mount(el, () => setReady(true))
            scene.current.pause(false)
          }
        })
        .catch(() => stop())
    }
    init()
    reduce.addEventListener('change', init)
    el.addEventListener('webglcontextlost', stop)
    return () => {
      live = false
      reduce.removeEventListener('change', init)
      el.removeEventListener('webglcontextlost', stop)
      scene.current?.dispose()
      scene.current = null
    }
  }, [])
  useEffect(() => {
    if (!ready) return
    scene.current?.pause(paused)
    if (paused) return
    const timer = setInterval(
      () => {
        if (
          !document.hidden &&
          canvas.current &&
          canvas.current.getBoundingClientRect().bottom > 0
        )
          setIndex((i) => (i + 1) % 5)
      },
      index === 0 ? 11500 : 5800,
    )
    return () => clearInterval(timer)
  }, [paused, ready, index])
  useEffect(() => {
    if (!scene.current) return
    scene.current.transition(index)
    let end = 0
    const id = setInterval(() => {
      setLabel(captions[index].slice(0, ++end))
      if (end >= captions[index].length) clearInterval(id)
    }, 34)
    return () => clearInterval(id)
  }, [index])
  return (
    <div className={'stage ' + (paused ? 'resting' : '')}>
      <div className="halo" aria-hidden="true">
        <div />
        <div />
        <div />
      </div>
      <div className="floor" />
      <div className="scene">
        {!ready && (
          <img src={siteBase + '/bot.webp'} className="poster" alt="NoseBot" />
        )}
        <canvas
          ref={canvas}
          className={ready ? 'live' : ''}
          role={ready ? 'button' : 'img'}
          tabIndex={ready ? 0 : -1}
          onClick={() => setIndex((i) => (i + 1) % captions.length)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              setIndex((i) => (i + 1) % captions.length)
            }
          }}
          aria-label="Change 3D scene"
        />
      </div>
      <div className="console">
        <span>
          <b>&gt;</b> {ready ? label : captions[0]}
          <i />
        </span>
        {ready && (
          <div className="flex items-center">
            <button
              aria-label="Previous scene"
              onClick={() => setIndex((index + 4) % 5)}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              aria-label={paused ? 'Play animation' : 'Pause animation'}
              onClick={() => setPaused(!paused)}
            >
              {paused ? (
                <Play size={12} fill="currentColor" />
              ) : (
                <Pause size={12} fill="currentColor" />
              )}
            </button>
            <button
              aria-label="Next scene"
              onClick={() => setIndex((index + 1) % 5)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
