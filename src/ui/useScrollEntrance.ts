'use client'

import { useLayoutEffect, useRef } from 'react'

// Only reset items when they leave through the bottom of the viewport.
// Scrolling back up through the archive keeps previously read text still.
export function useScrollEntrance(selector: string, contentKey: string) {
  const section = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const root = section.current
    if (!root || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.toggleAttribute(
            'data-waiting',
            !entry.isIntersecting && entry.boundingClientRect.top > 0,
          )
        }
      },
      { rootMargin: '0px 0px 48px' },
    )
    const elements = root.querySelectorAll(selector)
    for (const element of elements) observer.observe(element)
    return () => {
      observer.disconnect()
      for (const element of elements) element.removeAttribute('data-waiting')
    }
  }, [selector, contentKey])
  return section
}
