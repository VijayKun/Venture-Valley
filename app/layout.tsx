import '@fontsource-variable/nunito'
import { seo } from './seo'
export const metadata = seo(
  '/',
  'ROGOR Island | Play in your browser',
  'Explore a peaceful single-player 3D island in your browser. Walk through a snowy village, swim off the pier and collect discoveries in your journal.',
)
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
