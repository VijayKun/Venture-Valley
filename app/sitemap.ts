import { pages } from './links'
import { notes } from './notes'
import { origin } from './seo'
export const dynamic = 'force-static'
export default function sitemap() {
  return ['/', ...pages.map(([path]) => path), ...notes.map((n) => '/updates/' + n.slug)].map((path) => ({
    url: origin + path,
  }))
}
