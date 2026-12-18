import { seo } from '../../seo'
import { View, Play } from '../parts'
export const metadata = seo(
  '/about',
  'About ROGOR Island | A quiet browser game',
  'Meet the four regions of ROGOR Island, from the village Christmas tree to the telescope at Moonlight Hills.',
)
const stops = [
  [
    'village',
    'Welcome Village',
    'Start at the crossroads. Stack a snow friend in winter or leave a letter for your future self at the red mailbox.',
  ],
  [
    'beach',
    'Sunset Beach',
    'Follow the beach road to the lighthouse. Walk out to the end of the pier or swim along the shore.',
  ],
  [
    'forest',
    'Whispering Forest',
    'Look for a wooden swing east of the pond. A few gentle pushes will carry you through the branches.',
  ],
  [
    'hills',
    'Moonlight Hills',
    'Find the campfire on the ridge. After dark, try tracing a constellation through the telescope.',
  ],
] as const
export default function About() {
  return (
    <>
      <section className="lead">
        <div>
          <small>About the island</small>
          <h1>Room to wander.</h1>
          <p>
            ROGOR Island is a single-player 3D world you can explore right in your browser. Start in the
            village and pick any path that catches your eye.
          </p>
          <Play>Enter Island</Play>
        </div>
        <figure>
          <View photo="evening" first />
          <figcaption>Welcome Village · Christmas lights</figcaption>
        </figure>
      </section>
      <section className="split">
        <h2>What do you do here?</h2>
        <div>
          <p>
            Take a walk, stop at a signpost or spend a few minutes roasting a marshmallow. When you get close
            to something you can use, a small prompt appears. You decide whether to stop.
          </p>
          <p>
            Your journal remembers what you find on this browser. There’s no mission list to finish, no
            competition and no daily grind.
          </p>
        </div>
      </section>
      <section>
        <small>Field guide</small>
        <h2>Four corners of the island</h2>
        <div className="regions">
          {stops.map(([photo, name, text], i) => (
            <div key={photo}>
              <View photo={photo} />
              <h3>
                <b>0{i + 1}</b>
                {name}
              </h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="closing">
        <small>The idea behind ROGOR</small>
        <h2>A walk can be enough.</h2>
        <p>
          The island leaves room for detours. If you spend your whole visit watching the water from the pier,
          you’ve had a perfectly good visit.
        </p>
        <Play>Enter Island</Play>
      </section>
    </>
  )
}
