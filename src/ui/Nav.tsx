'use client'
import Link from 'next/link'
import { siteBase } from '@/lib/site'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
export function Brand({ logo }: { logo?: string | null }) {
  return (
    <Link className="brand" href="/">
      <img width="42" height="42" src={logo || siteBase + '/mark.svg'} alt="" />
      <span>
        BoomBigNose <b>Lab</b>
      </span>
    </Link>
  )
}
export function Nav({
  logo,
  github,
  hasBoard,
  hasOCR,
}: {
  logo?: string | null
  github?: string | null
  hasBoard: boolean
  hasOCR: boolean
}) {
  const here = usePathname()
  const [open, setOpen] = useState(false)
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false)
      }}
    >
      <div
        className="wrap bar"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) setOpen(false)
        }}
      >
        <Brand logo={logo} />
        <nav className={open ? 'open' : ''}>
          {[
            'Models',
            ...(hasOCR ? ['Try OCR'] : []),
            ...(hasBoard ? ['Benchmarks'] : []),
            'Projects',
            'About',
          ].map((name) => (
            <Link
              key={name}
              className={
                here.startsWith(
                  name === 'Try OCR' ? '/ocr' : '/' + name.toLowerCase(),
                )
                  ? 'active'
                  : ''
              }
              href={
                name === 'Try OCR'
                  ? '/ocr'
                  : name === 'Benchmarks'
                    ? '/#benchmarks'
                    : '/' + name.toLowerCase()
              }
            >
              {name}
            </Link>
          ))}
        </nav>
        {github && (
          <a
            className="github"
            href={github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              width="20"
              height="20"
              aria-hidden
            >
              <path d="M12 .5a12 12 0 0 0-3.8 23.38c.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.1-.77.42-1.3.76-1.6-2.66-.3-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.52 11.52 0 0 1 6 0c2.3-1.55 3.31-1.23 3.31-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.38.81 1.1.81 2.22v3.3c0 .32.22.7.83.58A12 12 0 0 0 12 .5" />
            </svg>
            <span>GitHub</span>
            <ArrowUpRight size={16} />
          </a>
        )}
        <button
          aria-label="Toggle menu"
          aria-expanded={open}
          className="hamburger"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
