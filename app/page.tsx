import './style.css'
import Arrival from './Arrival'
import { pages } from './links'
import { Schema, origin, creator } from './seo'

export default function Game() {
  return (
    <>
      <Schema
        data={{
          '@type': 'VideoGame',
          name: 'ROGOR Island',
          url: origin + '/',
          gamePlatform: 'Web browser',
          playMode: 'https://schema.org/SinglePlayer',
          image: origin + '/field/village.webp',
          description:
            'A peaceful 3D island with four regions, small activities and a local discovery journal.',
          author: { '@type': 'Person', name: creator, url: origin + '/developer' },
        }}
      />
      <noscript>
        <p>
          ROGOR Island is a single-player 3D exploration game. Enable JavaScript to play, or read the island
          guide.
        </p>
        {pages.map(([path, label]) => (
          <p key={path}>
            <a href={path}>{label}</a>
          </p>
        ))}
        <style>{'.arrival{display:none}'}</style>
      </noscript>
      <Arrival />
    </>
  )
}
