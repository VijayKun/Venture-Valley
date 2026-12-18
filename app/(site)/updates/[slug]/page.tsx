import { notFound } from 'next/navigation'
import { creator, origin, Schema, seo } from '../../../seo'
import { notes, displayDate } from '../../../notes'
import { View, Play } from '../../parts'
export const dynamicParams = false
export const generateStaticParams = () => notes.map(({ slug }) => ({ slug }))
type Props = { params: Promise<{ slug: string }> }
async function find({ params }: Props) {
  const { slug } = await params
  return notes.find((n) => n.slug === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const n = await find(props)
  return seo('/updates/' + n.slug, n.title + ' | ROGOR Island', n.summary, n.photo, n.date)
}
export default async function Update(props: Props) {
  const n = await find(props)
  return (
    <article className="story">
      <Schema
        data={{
          '@type': 'BlogPosting',
          headline: n.title,
          datePublished: n.date,
          description: n.summary,
          image: origin + '/field/' + (n.photo ?? 'village') + '.webp',
          url: origin + '/updates/' + n.slug,
          author: { '@type': 'Person', name: creator, url: origin + '/developer' },
        }}
      />
      <a href="/updates">← Back to Updates</a>
      <small>
        {n.category} · <time dateTime={n.date}>{displayDate(n.date)}</time>
      </small>
      <h1>{n.title}</h1>
      <p>{n.summary}</p>
      {n.photo && <View photo={n.photo} first />}
      {n.sections.map(([heading, text]) => (
        <div key={heading}>
          <h2>{heading}</h2>
          <p>{text}</p>
        </div>
      ))}
      <p>
        By <a href="/developer">{creator}</a>
      </p>
      <Play>Play ROGOR Island</Play>
    </article>
  )
}
