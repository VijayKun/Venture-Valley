import { notes, displayDate } from '../../notes'
import { seo } from '../../seo'
import { View } from '../parts'
export const metadata = seo(
  '/updates',
  'Developer updates | ROGOR Island',
  'Read release notes from the developer of ROGOR Island, including changes to controls, performance and seasonal experiences.',
  'hills',
)
export default function Updates() {
  return (
    <>
      <section>
        <small>From the developer</small>
        <h1>Island updates</h1>
        <p>New details, small fixes and the stories behind them.</p>
      </section>
      {notes.map((note, i) => (
        <article key={note.slug} className="lead post">
          <View photo={note.photo ?? 'village'} first={!i} />
          <div>
            <small>
              {note.category} · <time dateTime={note.date}>{displayDate(note.date)}</time>
            </small>
            <h2>{note.title}</h2>
            <p>{note.summary}</p>
            <a href={'/updates/' + note.slug} aria-label={'Read more about ' + note.title}>
              Read more →
            </a>
          </div>
        </article>
      ))}
    </>
  )
}
