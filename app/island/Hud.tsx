import {pages} from '../links'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Armchair, Compass, Gamepad2, Move, Sparkles, X } from 'lucide-react'
import { useWorld, set, control } from '../data'
import type { Stop } from './stops'
import { rest } from '../TravelTools'

export function useModal() {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    const opener = document.activeElement as HTMLElement | null
    // Keep Tab inside the active panel even when Chromium would move focus
    // into the browser chrome. Activities may swap their controls while open.
    function cycle(event: KeyboardEvent) {
      if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return
      const items = Array.from(
        el.querySelectorAll<HTMLElement>(
          'button:enabled,input:enabled,textarea:enabled,select:enabled,a[href],[tabindex="0"]',
        ),
      ).filter((item) => item.tabIndex >= 0 && item.getClientRects().length > 0)
      if (!items.length) return
      const index = items.indexOf(document.activeElement as HTMLElement)
      if (index === -1 || (event.shiftKey ? index === 0 : index === items.length - 1)) {
        event.preventDefault()
        items[event.shiftKey ? items.length - 1 : 0].focus()
      }
    }
    el.addEventListener('keydown', cycle)
    el.showModal()
    return () => {
      el.removeEventListener('keydown', cycle)
      el.close()
      requestAnimationFrame(() => {
        if (document.querySelector('dialog[open]')) return
        const prompt = document.querySelector<HTMLElement>('.islePrompt:not([inert])')
        const host = document.querySelector<HTMLElement>('.islandHost')
        const target = opener?.isConnected && opener !== document.body ? opener : (prompt ?? host)
        target?.focus({ preventScroll: true })
      })
    }
  }, [])
  return ref
}

export function InteractionModal({
  name,
  children,
  onClose,
}: {
  name: string
  children: ReactNode
  onClose: () => void
}) {
  const ref = useModal()
  return (
    <dialog
      className="activityDialog"
      aria-label={name}
      ref={ref}
      onCancel={onClose}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {children}
    </dialog>
  )
}

export function Discovery({ name }: { name: string }) {
  const [show, setShow] = useState(true)
  useEffect(() => {
    const id = setTimeout(() => setShow(false), 2900)
    return () => clearTimeout(id)
  }, [])
  return show ? (
    <div role="status" className="discovery">
      <Sparkles size={18} />
      <div>
        <small>New discovery</small>
        {name}
      </div>
    </div>
  ) : null
}

export function toggleHelp() {
  control.keys.clear()
  control.brake = false
  control.joy = [0, 0]
  set({ panel: useWorld.getState().panel === 'Help' ? '' : 'Help' })
}

const shortcuts = [
  ['WASD', 'Walk · arrow keys work too'],
  ['Shift', 'Run while moving'],
  ['Space', 'Jump on land'],
  ['E', 'Interact'],
  ['F', 'Sit or stand at a bench'],
  ['G', 'Emotes · 1–5 to play'],
  ['J', 'Open journal'],
  ['M', 'Open map'],
  ['Esc', 'Close a panel'],
]
export function Help() {
  const ref = useModal()
  return (
    <dialog className="atlas guideKeys" ref={ref} aria-label="Menu and Controls" onCancel={toggleHelp}>
      <div className="atlasTop">
        Island menu
        <button aria-label="Close controls" onClick={toggleHelp}>
          <X />
        </button>
      </div>
      <div className="islandLinks" role="navigation" aria-label="Island pages">
        <button onClick={toggleHelp}>Resume</button>
        {pages.map(([path,label])=><a key={path} href={path}>{label}</a>)}
      </div>
      <strong>Controls</strong>
      <p className="keyHelp">Drag to look around. Scroll to zoom.</p>
      <div className="shortcuts">
        {shortcuts.map(([key, text]) => (
          <div key={key}>
            <kbd>{key}</kbd>
            {text}
          </div>
        ))}
      </div>
      <p className="touchHelp">
        Drag the left stick to move. Swipe the scene to look around. Tap a prompt to interact or sit. Use the
        icons to explore the map, journal and emotes.
      </p>
    </dialog>
  )
}
export function HelpButton({ showTip }: { showTip: boolean }) {
  const [tip, display] = useState(false)
  useEffect(() => {
    try {
      if (localStorage.getItem('rogor-controls-tip-v1')) return
      localStorage.setItem('rogor-controls-tip-v1', 'seen')
    } catch {
      /* Limited browser storage. */
    }
    display(true)
    const timer = window.setTimeout(() => display(false), 4700)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <div className="controlsDock">
      {tip && showTip && (
        <span className="moveTip">
          <Move size={15} />
          <span className="keyHelp">WASD to walk · Drag to look</span>
          <span className="touchHelp">Move with the stick · Swipe to look</span>
        </span>
      )}
      <button onClick={toggleHelp} aria-label="Menu and Controls" aria-haspopup="dialog">
        <Gamepad2 size={19} />
        <span>Menu</span>
      </button>
    </div>
  )
}

export function Prompt({
  stop,
  seat,
  sit,
  open,
}: {
  stop: Stop | null
  seat: boolean
  sit: boolean
  open: (s: Stop) => void
}) {
  const last = useRef('')
  const action = stop ? stop.prompt : seat ? (sit ? 'Stand up' : 'Sit on bench') : ''
  useLayoutEffect(() => {
    if (action) last.current = action
  }, [action])
  return (
    <button
      className="islePrompt"
      hidden={!action && !last.current}
      inert={!action}
      aria-hidden={!action}
      onClick={() => (stop ? open(stop) : seat && rest())}
    >
      <kbd>{stop ? 'E' : 'F'}</kbd>
      {stop ? <Compass size={17} /> : <Armchair size={18} />}
      <span>{action || last.current}</span>
    </button>
  )
}
