import type { Metadata } from 'next'

export const origin = 'https://rogor.fun'
export const creator = 'Vijay Singh Kushwah'
export function seo(
  path: string,
  title: string,
  description: string,
  photo = 'village',
  date?: string,
): Metadata {
  const url = origin + path
  const images = [origin + '/field/' + photo + '.webp']
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'ROGOR Island',
      images,
      ...(date ? { type: 'article', publishedTime: date } : { type: 'website' }),
    },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
export function Schema({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c'),
      }}
    />
  )
}
