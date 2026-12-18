import { control } from '../data'
import { homes, outline, routes, trails, shore, pathDistance, pond, lake } from './land'

const coast = outline().join(' ')
const groves = Array.from({ length: 320 }, (_, i) => {
  const x = Math.sin(i * 31.9) * 178,
    z = Math.cos(i * 17.6) * 121
  if (
    z > 78 ||
    shore(x, z) < 16 ||
    pathDistance(x, z) < 7 ||
    Math.min(pond(x, z), lake(x, z)) < 3 ||
    Math.hypot(x, z) < 28
  )
    return null
  return (
    <use
      key={i}
      href="#fir"
      transform={'translate(' + x + ' ' + z + ') scale(' + (i % 3 === 1 ? 0.8 : 1) + ')'}
    />
  )
})
export function AtlasChart({
  current,
  go,
}: {
  current: number
  go: React.Dispatch<(typeof routes)[number]>
}) {
  return (
    <svg viewBox="-242 -205 484 410" role="img" aria-label="Island trails and current position">
      <defs>
        <pattern id="waves" width="43" height="32" patternUnits="userSpaceOnUse">
          <path
            d="M3 6q4 4 8 0q4 4 8 0M27 22q3 3 6 0q3 3 6 0"
            stroke="#fff"
            opacity=".32"
            fill="none"
            strokeWidth="1.6"
          />
        </pattern>
        <clipPath id="isleClip">
          <polygon points={coast} />
        </clipPath>
        <g id="fir">
          <path d="M0 1V6" stroke="#78664a" strokeWidth="1.5" />
          <path d="M0-7L-4 1H-2L-5 4H5L2 1H4Z" fill="#438960" />
          <path d="M0-7V4H5L2 1H4Z" fill="#296b54" />
        </g>
        <g id="summit">
          <path d="M-16 8L0-14L15 8Z" fill="#967c62" />
          <path d="M0-14L15 8H2Z" fill="#716259" />
          <path d="M-7-4L0-14L8-2L2-4L-1-1L-3-5Z" fill="#fff9e6" />
        </g>
        <g id="palm" strokeLinecap="round">
          <path d="M-1 6Q2 1 0-4" stroke="#895633" strokeWidth="2" fill="none" />
          <path d="M-7-1Q-4-8 0-4Q3-9 7-4M-4 1Q0-7 6 0" stroke="#367553" strokeWidth="2.4" fill="none" />
        </g>
      </defs>
      <rect x="-400" y="-300" width="800" height="600" fill="url(#waves)" />
      <polygon points={coast} stroke="#86d1ce" strokeWidth="28" strokeLinejoin="round" />
      <polygon points={coast} fill="#b4e4d8" stroke="#c8f3df" strokeWidth="12" strokeLinejoin="round" />
      <g clipPath="url(#isleClip)">
        <polygon points={coast} fill="#b3ce85" />
        <path d="M-230-110Q-72-115 -25-22T-94 86L-230 74" fill="#85b77c" />
        <path d="M-197-190H180L114-50Q30-35-49-72T-197-38" fill="#c6bc8c" />
        <path d="M-170 116Q42 54 200 91V202H-152Z" fill="#e9ca8b" />
        <polygon points={coast} stroke="#ffe0a0" strokeWidth="17" fill="none" strokeLinejoin="round" />
        {groves}
        {[-118, -92, -62, -32, -12, 16, 53, 84, 106].map((x, i) => (
          <use key={x} href="#summit" x={x} y={-93 - 21 * Math.sin(i * 2.4)} />
        ))}
        {[-68, -46, -17, 14, 32, 68, 93, 115, 136].map((x, i) => (
          <use key={x} href="#palm" x={x} y={87 + Math.sin(i) * 8} />
        ))}
        <g fill="#6ebfc2" stroke="#fff0bd" strokeWidth="2">
          <ellipse cx="-60" cy="-8" rx="10" ry="8" />
          <ellipse cx="71" cy="12" rx="17" ry="14" />
        </g>
      </g>
      {trails.map((line, i) => (
        <polyline
          points={line.join(' ')}
          key={i}
          stroke="#fff7d4"
          strokeWidth="3.2"
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      {homes.map((h) => (
        <g key={h.x} transform={'translate(' + h.x + ' ' + h.z + ')'}>
          <rect x="-3" y="-2" width="6" height="6" fill="#fff2cb" />
          <path d="M-5-1L0-6L5-1Z" fill="#ac512c" />
        </g>
      ))}
      <g transform="translate(200 -144)" fill="#185651">
        <text y="-23" fontSize="13" textAnchor="middle" fontWeight="900">
          N
        </text>
        <path d="M0-20L-7 12L0 6L7 12Z" />
        <path d="M0-20L0 6L7 12Z" fill="#fff8ce" />
      </g>
      <g
        fontSize="13"
        fontWeight="900"
        textAnchor="middle"
        fill="#154f49"
        stroke="#fbf7df"
        strokeWidth="3"
        paintOrder="stroke"
      >
        {routes.map((d, i) => (
          <g
            key={d.name}
            className="mapPin"
            onClick={() => go(d)}
            transform={'translate(' + d.x + ' ' + d.z + ')'}
          >
            <circle r={current === i ? 14 : 11} fill={d.color} stroke="#fff8df" strokeWidth="2" />
            <text fill="white" stroke="none" y="4">
              {i + 1}
            </text>
            <text y={i === 2 || i === 3 || i === 5 ? -18 : 27}>{d.name}</text>
          </g>
        ))}
      </g>
      <circle
        cx={control.x}
        cy={control.z}
        pointerEvents="none"
        r="4"
        stroke="white"
        strokeWidth="2"
        fill="#142854"
      />
    </svg>
  )
}
