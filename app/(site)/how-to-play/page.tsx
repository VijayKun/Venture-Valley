import { Keyboard, Smartphone, Compass, BookOpen, SunMoon, Waves } from 'lucide-react'
import { seo } from '../../seo'
import { Play } from '../parts'
export const metadata = seo(
  '/how-to-play',
  'How to play ROGOR Island | Controls & guide',
  'Desktop keys, touch controls, map travel, swimming, journal saves and sound settings for ROGOR Island.',
  'beach',
)
const keys = [
  ['W A S D', 'Walk, or use the arrow keys'],
  ['Shift', 'Hold while walking to run'],
  ['Space', 'Jump on land'],
  ['E', 'Use the nearby prompt'],
  ['F', 'Sit or stand by a bench'],
  ['G', 'Open emotes, or press 1–5 to perform one'],
  ['M', 'Open the map'],
  ['J', 'Open the journal'],
  ['Esc', 'Close a panel'],
]
const tips = [
  [
    Waves,
    'Swimming & cycling',
    'Walk into deeper water to swim. Steer as usual and head for shallow water to walk again. Cycling is disabled in this edition.',
  ],
  [
    Compass,
    'Map travel',
    'Open Map and choose a numbered pin or region name to travel there. Try Sunset Beach for your first swim.',
  ],
  [
    BookOpen,
    'Your journal',
    'Interact with landmarks to record discoveries. Look under each region for clues to places you haven’t visited.',
  ],
  [
    SunMoon,
    'Light & sound',
    'Each real second is one island minute. A full day takes 24 minutes. Choose the moon to skip to 22:00 or the sun to skip to 15:30. Use the speaker to enable ambience, then adjust the volume slider.',
  ],
] as const
export default function Guide() {
  return (
    <>
      <section>
        <small>Visitor guide</small>
        <h1>How to play</h1>
        <p>Start at the village sign. Walk up to it and read your first clue.</p>
        <div className="controls">
          <div>
            <Keyboard />
            <h2>Desktop</h2>
            <p>Drag to look around. Scroll to zoom.</p>
            {keys.map(([key, text]) => (
              <div className="key" key={key}>
                <span>
                  {key.split(' ').map((k) => (
                    <kbd key={k}>{k}</kbd>
                  ))}
                </span>
                {text}
              </div>
            ))}
          </div>
          <div>
            <Smartphone />
            <h2>Phone & tablet</h2>
            <h3>Move and look</h3>
            <p>
              Drag the stick on the left to walk. Swipe across the scenery with your other thumb to turn the
              camera.
            </p>
            <h3>Stop and explore</h3>
            <p>
              Tap a nearby prompt to interact or take a seat. Tap the emotes icon and choose a gesture. Use
              the book and map icons to plan your next stop.
            </p>
            <h3>Need a reminder?</h3>
            <p>
              The gamepad icon opens the menu and controls. Tap Resume to return. Running and jumping require
              a keyboard.
            </p>
          </div>
        </div>
      </section>
      <section className="tips">
        {tips.map(([Icon, title, text]) => (
          <div key={title}>
            <Icon />
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>
      <section className="split">
        <h2>Before you go</h2>
        <div>
          <h3>Where is my progress?</h3>
          <p>
            Discoveries, letters and preferences stay in this browser. Return on the same device and profile.
            Clearing site data or ending a private session can erase them. Each visit starts in Welcome
            Village.
          </p>
          <h3>Still on the poster?</h3>
          <p>
            Give the models time to download. If the bar keeps moving without opening the village, reload on a
            stable connection and check that WebGL and hardware acceleration are available.
          </p>
          <h3>No sound?</h3>
          <p>
            Tap or click inside the game first. Check the speaker icon, volume slider and whether your browser
            tab is muted.
          </p>
          <Play />
        </div>
      </section>
    </>
  )
}
