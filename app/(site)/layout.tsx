import { creator } from '../seo'
import { pages } from '../links'
import { Play } from './parts'
import './site.css'

export default function FieldGuide({ children }: { children: React.ReactNode }) {
  return (
    <div className="field" data-static-guide="true">
      <a className="skip" href="#story">
        Skip to content
      </a>
      <header>
        <a className="brand" href="/">
          <img src="/icon.svg" alt="" width="35" height="35" />
          ROGOR Island
        </a>
        <nav aria-label="Island pages">
          {pages.map(([url, name]) => (
            <a key={url} href={url}>
              {name}
            </a>
          ))}
        </nav>
        <Play />
      </header>
      <main id="story">{children}</main>
      <footer>
        <a href="/">← Return to the island</a>
        <span>
          Made by <a href="/developer">{creator}</a>
        </span>
      </footer>
    </div>
  )
}
