'use client'
import dynamic from 'next/dynamic'
import { useCallback, useEffect, useRef, useState } from 'react'
import './arrival.css'

const Island = dynamic(() => import('./island/Island'), { ssr: false })
const poster = '/arrival-winter.webp'

export default function Page() {
  const [activate, ready] = useState<null | (() => void)>(null)
  const [entered, enter] = useState(false)
  const [visible, show] = useState(true)
  const [fallback, retry] = useState(false)
  const art = useRef<HTMLImageElement>(null)
  const game = useRef<HTMLDivElement>(null)
  // A preload can fail before hydration attaches the React error listener.
  useEffect(() => {
    const image = art.current
    if (image?.complete && !image.naturalWidth) retry(true)
  }, [])
  const onReady = useCallback((start: () => void) => ready(() => start), [])

  useEffect(() => {
    if (!entered) return
    game.current?.focus({ preventScroll: true })
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show(false)
      return
    }
    // Cleanup even if the browser suppresses transitionend in a background tab.
    const id = window.setTimeout(() => show(false), 650)
    return () => window.clearTimeout(id)
  }, [entered])

  return (
    <>
      {visible && (
        <div className="arrival" data-leaving={entered} aria-hidden={entered}>
          {/* One static export asset. React preloads this eager high-priority image in the initial HTML. */}
          <img
            ref={art}
            className="arrivalArt"
            src={fallback ? '/arrival-fallback.jpg' : poster}
            width={1672}
            height={941}
            fetchPriority="high"
            loading="eager"
            alt=""
            draggable={false}
            onError={(e) => {
              if (!fallback) retry(true)
              else e.currentTarget.hidden = true
            }}
          />
          <div className="arrivalFoot">
            {activate ? (
              <button
                type="button"
                disabled={entered}
                onClick={() => {
                  if (entered) return
                  activate()
                  enter(true)
                }}
              >
                Enter Island
              </button>
            ) : (
              <span role="status" aria-label="Loading island" className="arrivalDots">
                <i />
                <i />
                <i />
              </span>
            )}
          </div>
        </div>
      )}
      <div ref={game} tabIndex={-1} inert={!entered} className="islandHost">
        <Island onReady={onReady} entered={entered} />
      </div>
    </>
  )
}
