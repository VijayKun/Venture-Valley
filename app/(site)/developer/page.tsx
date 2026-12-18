import { creator, origin, Schema, seo } from '../../seo'
import { View } from '../parts'
export const metadata = seo(
  '/developer',
  creator + ' | Creator of ROGOR Island',
  'Meet the independent developer behind ROGOR Island, explore the project and get in touch for support.',
  'forest',
)
const profiles = ['https://github.com/VijayKun', 'https://x.com/V1jayy']
export default function Developer() {
  return (
    <>
      <Schema
        data={{
          '@type': 'Person',
          name: creator,
          url: origin + '/developer',
          sameAs: profiles,
          jobTitle: 'Independent developer',
        }}
      />
      <section className="lead profile">
        <div>
          <small>Meet the developer · India</small>
          <h1>{creator}</h1>
          <h3>Independent developer &amp; creator of ROGOR Island</h3>
          <p>
            I’m a Computer Science and Engineering student from India. I build and maintain ROGOR Island, from
            the paths through the forest to the way the controls feel on a phone.
          </p>
          <div className="profiles">
            <a rel="me" href={profiles[0]}>
              GitHub ↗
            </a>
            <a rel="me" href={profiles[1]}>
              X · @V1jayy ↗
            </a>
          </div>
        </div>
        <figure>
          <View photo="forest" first />
          <figcaption>From my project · Whispering Forest</figcaption>
        </figure>
      </section>
      <section className="split">
        <h2>Why I made ROGOR</h2>
        <div>
          <p>
            I like building software that gives people something to explore. I wanted a place you could visit
            between other things, even if you only had time for a short walk.
          </p>
          <p>
            How do you invite someone down a path? A light through the trees or a swing beside a pond can do
            that without a quest marker.
          </p>
        </div>
      </section>
      <section className="split">
        <div>
          <small>Selected work</small>
          <h2>ROGOR Island</h2>
        </div>
        <div>
          <p>
            A browser-based 3D world built with TypeScript, React and Next.js. Three.js and React Three Fiber
            draw the island, Rapier handles physics, and Cloudflare Workers serves the site.
          </p>
          <a href="/updates">Read the development notes →</a>
        </div>
      </section>
      <section className="closing">
        <small>Contact &amp; support</small>
        <h2>Found a rough edge?</h2>
        <p>
          Email me with your device, browser and what happened. Please leave out private letters and other
          personal details.
        </p>
        <a href="mailto:vjykun@gmail.com">vjykun@gmail.com</a>
      </section>
    </>
  )
}
