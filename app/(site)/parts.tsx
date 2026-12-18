import { ArrowUpRight } from 'lucide-react'
export function Play({ children = 'Play ROGOR' }: { children?: string }) {
  return (
    <a href="/" className="play">
      {children}
      <ArrowUpRight size={17} aria-hidden />
    </a>
  )
}
const views = {
  evening: 'Lights on the village Christmas tree beside the arch at night',
  village: 'A winter explorer by the decorated tree in Welcome Village',
  beach: 'The wooden pier looking out to sea at Sunset Beach',
  forest: 'Snow-covered trees around the pond in Whispering Forest',
  hills: 'A fire and telescope on the snowy ridge of Moonlight Hills',
}
export function View({ photo, first = false }: { photo: keyof typeof views; first?: boolean }) {
  return (
    <img
      className="view"
      width="1440"
      height="890"
      src={'/field/' + photo + '.webp'}
      alt={views[photo]}
      loading={first ? 'eager' : 'lazy'}
    />
  )
}
