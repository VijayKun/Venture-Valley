import { Conversation, Customize } from "./Conversation";
import { startTalk } from "./data";
import { useEffect, useMemo, useState, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  Plus,
  Search,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Mouse,
  Maximize2,
  Compass,
  X,
  ArrowUpRight,
  MapPin,
  Trees,
  Sparkles,
} from "lucide-react";
import Scene, { Badge } from "./Scene";
import {
  control as c,
  demo,
  hubs,
  paths,
  starts,
  tierColors,
  kind,
  useWorld,
  set,
  plot,
  Product,
  districts,
  colors,
  locate,
  visit,
  region,
  categories,
  tier,
  styles,
  limits,
  save,
} from "./data";
import { building } from "./models";

function WorldMap({ big = false }) {
  const { products, zone, quality, iso, night } = useWorld();
  const [, refresh] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => refresh(Date.now()), 110);
    return () => clearInterval(timer);
  }, []);
  const svg = (
    <svg
      viewBox={big ? "-69 -69 138 138" : [c.x - 21, c.z - 21, 42, 42].join(" ")}
      style={{ background: "#abd480", height: "100%", width: "100%" }}
    >
      {hubs.map(([x, z], d) => (
        <g key={d}>
          <rect
            x={x < 0 ? -69 : 0}
            y={z < 0 ? -69 : 0}
            width={69}
            height={69}
            fill={["#acd67a", "#93cb95", "#e1ce92", "#90bcc1"][d]}
          />
          {paths(d, products).map(({ width, pts }, j) => (
            <polyline
              key={j}
              points={pts.map((a) => a.join(",")).join(" ")}
              stroke="#fff1cd"
              fill="none"
              strokeWidth={width}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          <circle
            cx={x}
            cy={z}
            r={3.4}
            fill={["#fa9db4", "#4b9051", "#379bcc", "#f4873b"][d]}
            stroke="#fff"
            strokeWidth=".6"
          />
          {big && (
            <text
              x={x}
              y={z < 0 ? -53 : 54}
              fontSize={4}
              fontWeight="bold"
              fill="#23473c"
              textAnchor="middle"
            >
              {districts[d]}
            </text>
          )}
        </g>
      ))}
      <path d="M-69 0H69" stroke="#52b7dc" strokeWidth="7" />
      <ellipse rx={18} ry={11} fill="#52b7dc" />
      {[-28, 28].map((x) => (
        <path
          key={x}
          d={"M" + x + " -4.5v9"}
          stroke="#b07441"
          strokeWidth={5}
        />
      ))}
      {products.map((p, i) => {
        const { x, z } = plot(p);
        return (
          <rect
            key={i}
            onClick={() => big && locate(i)}
            x={x - 2.5}
            y={z - 2.5}
            width="5"
            height="5"
            rx=".9"
            fill={p.status === "Undisclosed" ? "#7b8582" : tierColors[tier(p)]}
            stroke={p.visits ? "#ffdc41" : "#fffbea"}
            strokeWidth=".65"
          >
            <title>
              {p.name} · {kind(p)}
            </title>
          </rect>
        );
      })}
      <g
        transform={
          "translate(" +
          c.x +
          " " +
          c.z +
          ") rotate(" +
          (-c.angle * 180) / Math.PI +
          ")"
        }
      >
        <path
          d="M0 -3 L2 2 0 1.3 -2 2Z"
          fill="#2163e7"
          stroke="white"
          strokeLinejoin="round"
          strokeWidth=".8"
        />
      </g>
    </svg>
  );
  if (!big)
    return (
      <button
        className="mini"
        title="World map (M)"
        onClick={() => set({ panel: "World map" })}
      >
        {svg}
        <b>N</b>
        <span>
          <Maximize2 size={16} />
        </span>
      </button>
    );
  return (
    <div className="flex gap-4">
      <div className="mapColumn">
        <div className="atlas">{svg}</div>
        <div className="grid grid-cols-2 gap-1 mt-3">
          {styles.map((name, i) => (
            <div key={name} className="flex gap-2 items-center text-xs">
              <i
                style={{
                  background: tierColors[i],
                  width: 11,
                  height: 11,
                  borderRadius: 3,
                }}
              />
              {name}
            </div>
          ))}
        </div>
        <small>Gold outline = visited · Gray = undisclosed</small>
      </div>
      <section className="flex-1">
        <strong>Fast travel</strong>
        {districts.map((name, i) => (
          <button
            className="row"
            key={i}
            onClick={() => {
              c.warp = starts[i];
              set({ panel: "", target: -1 });
            }}
          >
            <MapPin size={16} />
            {name}
            {i === zone ? " •" : ""}
          </button>
        ))}
        <label>
          Ambient volume
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={useWorld.getState().volume}
            onChange={(e) =>
              set({ volume: +e.target.value, sound: +e.target.value > 0 })
            }
          />
        </label>
        <label>
          Graphics
          <select
            value={quality}
            onChange={(e) => set({ quality: e.target.value })}
          >
            {["Auto", "Low", "High"].map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
        <button className="row" onClick={() => set({ iso: !iso })}>
          {iso ? "Follow camera" : "Aerial view"}
        </button>
        <button className="row" onClick={() => set({ night: !night })}>
          {night ? "Daylight" : "Nightfall"}
        </button>
      </section>
    </div>
  );
}
function Find() {
  const products = useWorld((s) => s.products),
    [q, query] = useState(""),
    [sort, order] = useState("Name");
  const list = products
    .map((p, i) => ({ p, i }))
    .filter(({ p }) =>
      [
        p.name,
        p.category,
        p.founder,
        p.status === "Undisclosed" ? "Neutral lodge" : styles[tier(p)],
        districts[region(p)],
        p.mrr,
        p.mrr == null ? "undisclosed" : "$" + limits[tier({ mrr: p.mrr })],
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
    )
    .sort(({ p: a }, { p: b }) =>
      sort === "Name"
        ? a.name.localeCompare(b.name)
        : sort === "Newest"
          ? b.date.localeCompare(a.date)
          : sort === "Most visited"
            ? b.visits - a.visits
            : sort === "MRR"
              ? (b.mrr ?? -1) - (a.mrr ?? -1)
              : (b.users ?? -1) - (a.users ?? -1),
    );
  return (
    <>
      <div className="flex gap-2">
        <input
          autoFocus
          placeholder="Product, founder, category or tier"
          value={q}
          onChange={(e) => query(e.target.value)}
        />
        <select
          aria-label="Rank by"
          style={{ width: 135 }}
          onChange={(e) => order(e.target.value)}
        >
          {["Name", "Newest", "MRR", "Active users", "Most visited"].map(
            (x) => (
              <option key={x}>{x}</option>
            ),
          )}
        </select>
      </div>
      <small>
        Select a product to travel to its door. Demo data is fictional.
      </small>
      {!list.length && <p>No matching products.</p>}
      {list.map(({ p, i }) => (
        <button className="row" key={i} onClick={() => locate(i)}>
          <Badge p={p} />
          <span className="grow">
            {p.name}
            <small>
              {p.category} · {p.status}
            </small>
          </span>
          {sort === "Newest"
            ? p.date
            : sort === "MRR"
              ? p.mrr == null
                ? "—"
                : "$" + p.mrr.toLocaleString()
              : sort === "Active users"
                ? (p.users ?? "—")
                : sort === "Most visited"
                  ? p.visits
                  : districts[region(p)]}
          <ArrowUpRight size={16} />
        </button>
      ))}
    </>
  );
}
function Submit() {
  const products = useWorld((s) => s.products);
  const edit = useWorld((s) => (s.panel === "Edit product" ? s.near : -1));
  const original = products[edit];
  const [review, check] = useState<Product | null>(null);
  const [values, update] = useState<Partial<Product>>(original || {});
  const d = region(values),
    slot =
      original && region(original) === d
        ? original.slot
        : (Array.from({ length: 18 }, (_, i) => i).find(
            (i) => !products.some((p) => region(p) === d && p.slot === i),
          ) ?? 18);
  const p = {
    ...values,
    slot,
    status:
      values.users == null && values.mrr == null
        ? "Undisclosed"
        : "Self-reported",
    visits: original?.visits ?? 0,
  } as Product;
  const t = tier(p),
    h = plot(p).h,
    model = useMemo(() => building(p), [slot, t, p.status]);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = Object.fromEntries(
          new FormData(e.currentTarget),
        ) as Record<string, string>;
        if (!/^https?:\/\//i.test(data.url) || !new URL(data.url).hostname)
          return alert("Enter an HTTP or HTTPS website.");
        if (slot >= 18) return alert("This region has filled all local plots.");
        try {
          if (!review) {
            check({ ...p, ...data });
            e.currentTarget.closest("article")?.scrollTo(0, 0);
            return;
          }
          const next = products.slice(),
            index = original ? edit : products.length;
          next[index] = review;
          save(next);
          locate(index);
        } catch {
          alert("Local storage is full. Try a smaller logo.");
        }
      }}
    >
      <div className="preview">
        <Canvas
          key={h}
          camera={{ position: [7, h * 0.75 + 3, h + 9], fov: 43 }}
        >
          <hemisphereLight intensity={2} />
          <directionalLight intensity={2} position={[4, 8, 6]} />
          <primitive object={model} />
          <OrbitControls
            target={[0, h * 0.45, 0]}
            enableZoom={false}
            enablePan={false}
            autoRotate
          />
        </Canvas>
      </div>
      <p className="text-center">
        {p.status === "Undisclosed" ? "Neutral lodge" : styles[t]} ·{" "}
        {districts[d]} · {p.status}
      </p>
      {review && (
        <section className="review">
          <div className="flex gap-2">
            <Badge p={review} />
            <strong>{review.name}</strong>
          </div>
          <p>{review.description}</p>
          <p>
            {review.founder} · {review.category}
          </p>
          <small>{review.url}</small>
          <p>
            {review.mrr == null
              ? "MRR undisclosed"
              : "$" + review.mrr.toLocaleString() + " MRR"}{" "}
            ·{" "}
            {review.users == null
              ? "Users undisclosed"
              : review.users.toLocaleString() + " active users"}
          </p>
        </section>
      )}
      <div className={review ? "hidden" : "grid grid-cols-2 gap-x-3"}>
        <label>
          Product name
          <input
            name="name"
            defaultValue={original?.name}
            maxLength={26}
            required
          />
        </label>
        <label>
          Website URL
          <input
            name="url"
            defaultValue={original?.url}
            type="url"
            placeholder="https://"
            required
          />
        </label>
        <label>
          Founder
          <input
            name="founder"
            defaultValue={original?.founder}
            required
            maxLength={42}
          />
        </label>
        <label>
          Category
          <select name="category" defaultValue={original?.category}>
            {categories.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="col-span-2">
          Description
          <input
            required
            maxLength={105}
            name="description"
            defaultValue={original?.description}
          />
        </label>
        <label>
          Logo · optional
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.size > 250000) {
                e.target.value = "";
                return alert("Please use an image under 250 KB.");
              }
              const r = new FileReader();
              r.onload = () =>
                update((v) => ({ ...v, logo: String(r.result) }));
              r.readAsDataURL(file);
            }}
          />
        </label>
        <label>
          Launch date
          <input
            name="date"
            type="date"
            defaultValue={
              original?.date || new Date().toISOString().slice(0, 10)
            }
          />
        </label>
        {(["mrr", "users"] as const).map((k) => (
          <label key={k}>
            {k === "mrr" ? "MRR ($)" : "Active users"} · optional
            <input
              type="number"
              defaultValue={original?.[k]}
              min="0"
              step={k === "mrr" ? 0.01 : 1}
              onChange={(e) =>
                update({
                  ...values,
                  [k]: e.target.value === "" ? undefined : +e.target.value,
                })
              }
            />
          </label>
        ))}
        <Customize p={p} update={update} />
      </div>
      <div className="checkout">
        <small>Local preview only. No payment or public listing.</small>
        <div className="flex gap-2 mt-2">
          {review && (
            <button type="button" onClick={() => check(null)}>
              Back
            </button>
          )}
          <button type="submit" className="primary grow">
            {review ? "Save locally & visit" : "Review listing"}
          </button>
        </div>
      </div>
    </form>
  );
}

function ambience() {
  const ctx = new AudioContext(),
    out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);
  const noise = (freq: number, q: number) => {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 7, ctx.sampleRate),
      data = buffer.getChannelData(0);
    for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      level = ctx.createGain();
    filter.type = "bandpass";
    filter.frequency.value = freq;
    filter.Q.value = q;
    level.gain.value = 0;
    source.buffer = buffer;
    source.loop = true;
    source.connect(filter).connect(level).connect(out);
    source.start();
    return level.gain;
  };
  const air = noise(380, 0.59),
    water = noise(1400, 0.75),
    leaves = noise(3200, 0.8);
  let next = ctx.currentTime + 1;
  function update() {
    const { volume, zone, night } = useWorld.getState(),
      t = ctx.currentTime;
    const lake = Math.min(
      Math.abs(c.z),
      Math.max(0, Math.hypot(c.x * 0.62, c.z) - 10),
    );
    const river = Math.exp(-lake * 0.16),
      gust = 0.76 + 0.18 * Math.sin(t * 0.53) + 0.12 * Math.sin(t * 0.89);
    out.gain.setTargetAtTime(document.hidden ? 0 : volume, t, 0.14);
    air.setTargetAtTime(0.18 * gust, t, 0.5);
    water.setTargetAtTime(0.18 * river, t, 0.45);
    leaves.setTargetAtTime((zone < 2 ? 0.035 : 0.011) * gust, t, 0.6);
    if (t < next || night || document.hidden) return;
    next = t + 4 + Math.random() * 9 + (zone > 1 ? 8 : 0);
    const hz = 1700 + Math.random() * 1350,
      pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 1.6 - 0.8;
    pan.connect(out);
    const count = 2 + Math.floor(Math.random() * 3);
    for (let j = 0; j < count; j++) {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        at = t + 0.03 + j * 0.214,
        len = 0.09 + Math.random() * 0.095,
        f = hz * (0.93 + 0.14 * Math.random());
      o.frequency.setValueAtTime(f, at);
      o.frequency.exponentialRampToValueAtTime(f * 1.28, at + len * 0.43);
      o.frequency.exponentialRampToValueAtTime(
        f * (j % 2 ? 0.89 : 1.08),
        at + len,
      );
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.018, at + 0.025);
      g.gain.exponentialRampToValueAtTime(0.00001, at + len);
      o.connect(g).connect(pan);
      o.start(at);
      o.stop(at + len + 0.02);
      if (j === count - 1) o.onended = () => pan.disconnect();
    }
  }
  void ctx.resume();
  update();
  const timer = setInterval(update, 220);
  document.addEventListener("visibilitychange", update);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", update);
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.022);
    setTimeout(() => ctx.close(), 130);
  };
}
function Presence() {
  const [total, show] = useState<number | null>(null);
  useEffect(() => {
    const id = localStorage.getItem("valley-session") || crypto.randomUUID();
    localStorage.setItem("valley-session", id);
    async function ping() {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/presence", {
          method: "POST",
          headers: { "x-valley-session": id },
        });
        show(res.ok ? (await res.json()).count : null);
      } catch {
        show(null);
      }
    }
    ping();
    const timer = setInterval(ping, 15000);
    document.addEventListener("visibilitychange", ping);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", ping);
    };
  }, []);
  return total === null ? null : (
    <span
      className="online"
      title="Browsers active on this server in the last 45 seconds"
    >
      <i />
      {total} online
    </span>
  );
}
function Time() {
  const [min, change] = useState(490),
    night = useWorld((s) => s.night);
  useEffect(() => {
    const t = setInterval(() => change((v) => (v + 1) % 720), 5000);
    return () => clearInterval(t);
  }, []);
  return (
    <>
      {night ? (
        <Moon size={16} />
      ) : (
        <Sun size={17} color="#d68b16" fill="#ffc54a" />
      )}
      {Math.floor(min / 60) || 12}:{String(min % 60).padStart(2, "0")}{" "}
      {night ? "PM" : "AM"}
    </>
  );
}
export default function Game() {
  const { panel, products, zone, near, sound } = useWorld(),
    p = products[near],
    count = products.filter((v) => v.visits).length;
  const [moving, move] = useState(false);
  useEffect(() => {
    if (sound) return ambience();
  }, [sound]);
  useEffect(() => {
    const local = localStorage.getItem("valley-products");
    if (local) set({ products: JSON.parse(local) });
    const saved = localStorage.getItem("valley-lake-view");
    if (saved) Object.assign(c, JSON.parse(saved));
    function persist() {
      const { x, z, angle, zoom, pitch } = c;
      localStorage.setItem(
        "valley-lake-view",
        JSON.stringify({ x, z, angle, zoom, pitch }),
      );
    }
    function stop() {
      c.keys.clear();
      c.joy = [0, 0];
      move(false);
      persist();
    }
    function key(e: KeyboardEvent) {
      const k = e.key.toLowerCase(),
        panel = useWorld.getState().panel;
      if (k === "escape" || (k === "m" && panel === "World map")) {
        set({ panel: "" });
        return;
      }
      if (panel || e.repeat || e.ctrlKey || e.metaKey) return;
      if (k === "m") set({ panel: "World map" });
      if (k === "e") {
        startTalk();
        move(false);
        return;
      }
      if (k === " ") e.preventDefault();
      c.keys.add(k);
      if (["w", "a", "s", "d"].includes(k)) move(true);
    }
    function up(e: KeyboardEvent) {
      c.keys.delete(e.key.toLowerCase());
      if (!c.keys.size) move(false);
    }
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", stop);
    window.addEventListener("pagehide", persist);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", stop);
      window.removeEventListener("pagehide", persist);
    };
  }, []);
  return (
    <main>
      <Scene />
      <header className="glass">
        <div className="seal">
          <Trees size={28} />
        </div>
        <div>
          <h1>{districts[zone]}</h1>
          <div className="meta">
            <Time />
            <Presence />
            <span>·</span>
            <Compass size={15} />
            <span
              data-score={count + "/" + products.length}
              aria-live="polite"
              key={count}
              className="pop"
            >
              {count} / {products.length} discovered
            </span>
          </div>
        </div>
      </header>
      <nav>
        <button
          title={sound ? "Mute" : "Enable sound"}
          onClick={() => set({ sound: !sound })}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button title="Search" onClick={() => set({ panel: "Search" })}>
          <Search />
        </button>
        <button
          title="List your building"
          className="primary"
          onClick={() => set({ panel: "List your building" })}
        >
          <Plus />
          <span>List your building</span>
        </button>
      </nav>
      <WorldMap />
      <div
        className="stick"
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const r = e.currentTarget.getBoundingClientRect(),
            x = e.clientX - r.left - 48,
            y = e.clientY - r.top - 48,
            l = Math.max(34, Math.hypot(x, y));
          c.joy = [x / l, y / l];
          (e.currentTarget.firstChild as HTMLElement).style.transform =
            "translate(" + (x / l) * 29 + "px," + (y / l) * 29 + "px)";
        }}
        onLostPointerCapture={(e) => {
          c.joy = [0, 0];
          (e.currentTarget.firstChild as HTMLElement).style.transform = "";
        }}
      >
        <i />
      </div>
      {panel === "Conversation" && p ? (
        <Conversation p={p} />
      ) : p ? (
        <aside className="glass">
          <div className="flex gap-2 items-center">
            <Badge p={p} />
            <strong>{p.name}</strong>
            <small>
              {p.status}
              {p.visits > 0 ? " · Discovered" : ""}
            </small>
          </div>
          {p.status !== "Demo" && (
            <button
              className="float-right text-xs p-1"
              onClick={() => set({ panel: "Edit product" })}
            >
              Edit product
            </button>
          )}
          <small>
            {kind(p)} · {districts[region(p)]}
          </small>
          <p>{p.description}</p>
          <small>
            {p.founder} · {p.category}
          </small>
          <small>
            {p.mrr != null
              ? "$" + p.mrr.toLocaleString() + " MRR"
              : "MRR undisclosed"}{" "}
            ·{" "}
            {p.users != null
              ? p.users.toLocaleString() + " users"
              : "Users undisclosed"}
          </small>
          <div className="flex gap-2 mt-3">
            <button className="primary grow" onClick={startTalk}>
              <span className="enter">Press E to talk</span>
              <span className="tap">Talk to founder</span>
            </button>
            <button onClick={visit} title="Visit website">
              <ArrowUpRight size={17} />
            </button>
          </div>
        </aside>
      ) : (
        <div className="hints glass" style={{ opacity: moving ? 0 : 1 }}>
          <kbd>W A S D</kbd> Move <Mouse size={17} /> Drag to look <kbd>E</kbd>{" "}
          Interact <kbd>M</kbd> Map
        </div>
      )}
      {panel && panel !== "Conversation" && (
        <div
          className="shade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) set({ panel: "" });
          }}
        >
          <article className={panel === "World map" ? "mapPanel" : ""}>
            <div className="flex justify-between items-center mb-3">
              <h2>{panel}</h2>
              <button title="Close" onClick={() => set({ panel: "" })}>
                <X />
              </button>
            </div>
            {panel === "Search" ? (
              <Find />
            ) : panel === "World map" ? (
              <WorldMap big />
            ) : (
              <Submit />
            )}
          </article>
        </div>
      )}
    </main>
  );
}
