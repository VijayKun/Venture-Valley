import { useState, useEffect } from 'react'
import { pushSwing, motion, useMoment, blank, letterKey, wishKey, snowKey, constellations } from './moments'
import { control } from '../data'
import { journalRecord } from './stops'

export function Wish() {
  const [text, edit] = useState(() => {
    try {
      return localStorage.getItem(wishKey) ?? ''
    } catch {
      return ''
    }
  })
  const [save, remember] = useState(false)
  const [status, report] = useState('')
  return (
    <form
      className="guestForm"
      onSubmit={(e) => {
        e.preventDefault()
        if (save) {
          try {
            localStorage.setItem(wishKey, text.trim())
          } catch {
            report('Unable to save here. Uncheck save to release without saving.')
            return
          }
        }
        edit('')
        control.view = { pos: [1.5, 2.5, 12], look: [-1, 1, 7], hidePlayer: true }
        useMoment.setState({ flying: true })
      }}
    >
      <textarea
        aria-label="Christmas wish"
        rows={2}
        maxLength={220}
        placeholder="A wish, just for you…"
        value={text}
        onChange={(e) => edit(e.target.value)}
      />
      <label>
        <input type="checkbox" checked={save} onChange={(e) => remember(e.target.checked)} /> Save this wish
        in this browser
      </label>
      <small role="status">{status || 'Your wish stays private. Only the lantern is visible.'}</small>
      <div className="cardActions">
        <button
          type="button"
          onClick={() => {
            try {
              localStorage.removeItem(wishKey)
              edit('')
              report('Saved wish removed.')
            } catch {
              report('Storage unavailable.')
            }
          }}
        >
          Forget saved wish
        </button>
        <button className="primaryBtn" disabled={!text.trim()} type="submit">
          Release lantern
        </button>
      </div>
    </form>
  )
}

function today() {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
export function Letter() {
  const [letter, store] = useState<{ text: string; date: string } | null>(() => {
    try {
      const item = JSON.parse(localStorage.getItem(letterKey) || 'null')
      if (item?.version === 1 && typeof item.text === 'string' && typeof item.date === 'string') return item
    } catch {
      /* Storage can be unavailable in private browsing. */
    }
    return null
  })
  const [text, edit] = useState(''),
    [date, pick] = useState(''),
    [error, report] = useState('')
  function commit(remove = false) {
    try {
      const data = { text: text.trim(), date, version: 1 }
      if (remove) localStorage.removeItem(letterKey)
      else localStorage.setItem(letterKey, JSON.stringify(data))
      store(remove ? null : data)
      edit('')
      pick('')
      report('')
    } catch {
      report('Browser storage unavailable. Your changes were not saved.')
    }
  }
  return (
    <form
      className="guestForm"
      onSubmit={(e) => {
        e.preventDefault()
        if (!letter && text.trim()) commit()
      }}
    >
      {letter ? (
        <>
          <p className="letterText">{letter.date > today() ? 'Sealed until ' + letter.date : letter.text}</p>
          <button type="button" onClick={() => commit(true)}>
            Delete letter
          </button>
        </>
      ) : (
        <>
          <textarea
            aria-label="Your letter"
            rows={5}
            maxLength={2400}
            placeholder="Dear future me…"
            value={text}
            onChange={(e) => edit(e.target.value)}
          />
          <label>
            Open on (optional)
            <input type="date" min={today()} value={date} onChange={(e) => pick(e.target.value)} />
          </label>
          <button type="submit" className="primaryBtn" disabled={!text.trim()}>
            Save letter
          </button>
        </>
      )}
      <small role="status">
        {error ||
          'Only in this browser. Clearing site data erases your letter. Anyone with access to this browser could read it.'}
      </small>
    </form>
  )
}
export function SnowBuilder() {
  const f = useMoment((s) => s.friend)
  const [status, report] = useState('')
  function change(part: Partial<typeof f>) {
    useMoment.setState({ friend: { ...f, ...part } })
    report('')
  }
  return (
    <>
      {f.stage < 3 ? (
        <button className="primaryBtn" onClick={() => change({ stage: f.stage + 1 })}>
          {['Roll the base', 'Stack the middle', 'Add the head'][f.stage]}
        </button>
      ) : (
        <>
          <div className="topicRow">
            {(['hat', 'scarf', 'face'] as const).map((key, i) => (
              <button key={key} onClick={() => change({ [key]: (f[key] + 1) % 3 })}>
                {['Hat', 'Scarf', 'Face'][i]} ·{' '}
                {
                  [
                    ['Top hat', 'Beanie', 'Santa'],
                    ['Berry', 'Pine', 'Honey'],
                    ['Happy', 'Sleepy', 'Curious'],
                  ][i][f[key]]
                }
              </button>
            ))}
          </div>
          <div className="cardActions">
            <button onClick={() => change(blank)}>Build again</button>
            <button
              className="primaryBtn"
              onClick={() => {
                try {
                  localStorage.setItem(snowKey, JSON.stringify(f))
                  report('Saved in this browser.')
                } catch {
                  report('Could not save on this device.')
                }
              }}
            >
              Save snowman
            </button>
          </div>
          <small role="status">{status}</small>
        </>
      )}
    </>
  )
}
export function Hold() {
  const [state, show] = useState('')
  useEffect(() => {
    const release = () => {
      motion.pushing = false
    }
    function down(e: KeyboardEvent) {
      if (e.code === 'Space') {
        e.preventDefault()
        motion.pushing = true
      }
    }
    function up(e: KeyboardEvent) {
      if (e.code === 'Space') release()
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', release)
    const timer = window.setInterval(
      () => show(motion.heat < 0.32 ? 'Soft white' : motion.heat < 0.74 ? 'Golden' : 'Burnt'),
      170,
    )
    return () => {
      release()
      clearInterval(timer)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', release)
    }
  }, [])
  return (
    <div className="cardActions">
      <span aria-live="polite">{state}</span>
      <button
        className="primaryBtn"
        style={{ touchAction: 'none', userSelect: 'none' }}
        onPointerDown={(e) => {
          motion.pushing = true
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onLostPointerCapture={() => (motion.pushing = false)}
      >
        Hold over fire <kbd>Space</kbd>
      </button>
    </div>
  )
}

const patterns = [
  '18,39 33,61 48,34 63,52 79,26',
  '16,26 25,34 37,36 49,49 74,45 71,63 49,66 49,49',
  '21,35 26,51 37,62 51,67 65,60 75,49 78,33',
]
export function Sky() {
  const [i, turn] = useState(0)
  const [noted, record] = useState('')
  return (
    <div className="scope">
      <svg viewBox="0 0 100 100" role="img" aria-label="Telescope star field">
        {Array.from({ length: 118 }, (_, j) => (
          <circle
            key={j}
            cx={(j * 157 + i * 3) % 101}
            cy={(j * j * 41) % 103}
            r={j % 3 ? 0.21 : 0.36}
            fill="#bde4ff"
          />
        ))}
        <path className="meteor" d="M14 12l11 7" stroke="white" strokeWidth=".48" />
        <polyline points={patterns[i]} stroke="#94b7eb" strokeWidth=".35" fill="none" />
        {patterns[i].split(' ').map((p, j) => (
          <circle key={j} cx={p.split(',')[0]} cy={p.split(',')[1]} fill="white" r="1.24" />
        ))}
      </svg>
      <div className="cardActions">
        <button
          onClick={() => {
            turn((i + 1) % 3)
            record('')
          }}
        >
          Turn scope
        </button>
        <button
          className="primaryBtn"
          onClick={() => {
            journalRecord('stars-' + i)
            record(constellations[i])
          }}
        >
          Trace stars
        </button>
      </div>
      <small role="status">
        {noted ? noted + ' · Noted in journal' : 'Follow a pattern across the night sky.'}
      </small>
    </div>
  )
}

export function SwingControls() {
  const [mode, setMode] = useState('Coast')
  const update = (push: boolean, brake: boolean) => {
    if (push && !motion.pushing) pushSwing()
    if (brake && !motion.braking) motion.velocity *= 0.45
    motion.pushing = push
    motion.braking = brake
    setMode(brake ? 'Braking' : push ? 'Pushing' : 'Coast')
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const push = ['Space', 'ArrowUp', 'KeyW'].includes(e.code)
      const brake = ['ArrowDown', 'KeyS'].includes(e.code)
      if (!push && !brake) return
      e.preventDefault()
      if (e.repeat) return
      if (e.type === 'keydown') update(push, brake)
      else if ((push && motion.pushing) || (brake && motion.braking)) update(false, false)
    }
    const clear = () => update(false, false)
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', clear)
    return () => {
      motion.pushing = motion.braking = false
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', key)
      window.removeEventListener('blur', clear)
    }
  }, [])
  return (
    <div className="cardActions swingPad">
      {['Push', 'Brake'].map((label, i) => (
        <button
          key={label}
          className={i ? '' : 'primaryBtn'}
          aria-pressed={mode === (i ? 'Braking' : 'Pushing')}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            update(!i, !!i)
          }}
          onPointerUp={() => update(false, false)}
          onPointerCancel={() => update(false, false)}
          onLostPointerCapture={() => {
            if (i ? motion.braking : motion.pushing) update(false, false)
          }}
          onClick={(e) => {
            if (e.detail === 0) {
              if (i) motion.velocity *= 0.3
              else pushSwing()
            }
          }}
        >
          {label} <kbd>{i ? 'S' : 'Space'}</kbd>
        </button>
      ))}
    </div>
  )
}

export function StackControls() {
  const count = useMoment((s) => s.stones)
  return (
    <div className="cardActions">
      <span role="status">{count === 5 ? 'Balanced!' : count + ' / 5'}</span>
      <button disabled={!count} onClick={() => useMoment.setState({ stones: count - 1 })}>
        Undo
      </button>
      <button className="primaryBtn" onClick={() => useMoment.setState({ stones: (count + 1) % 6 })}>
        {count === 5 ? 'Start over' : 'Add stone'}
      </button>
    </div>
  )
}

export function PierScope() {
  const [angle, turn] = useState(0)
  const [zoom, magnify] = useState(2)
  useEffect(() => {
    const az = (angle * Math.PI) / 180
    motion.zoom = zoom
    control.view = {
      pos: [0, 1.85, 117.9],
      look: [-80 * Math.sin(az), 1.6, 117.9 + 80 * Math.cos(az)],
      hidePlayer: true,
    }
    return () => {
      motion.zoom = 1
    }
  }, [angle, zoom])
  return (
    <div className="scopePad">
      <label>
        Pan
        <input type="range" min="-180" max="180" value={angle} onChange={(e) => turn(+e.target.value)} />
        <output>{angle}°</output>
      </label>
      <label>
        Zoom
        <input
          type="range"
          min="1"
          max="5"
          step=".25"
          value={zoom}
          onChange={(e) => magnify(+e.target.value)}
        />
        <output>{zoom}×</output>
      </label>
    </div>
  )
}
