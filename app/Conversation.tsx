import { AvatarEditor } from "./AvatarEditor";
import { useEffect, useState, useMemo } from "react";
import { Product, Persona, set, visit } from "./data";
import { look, scripted, extras, cuts } from "./founders";
import { X, ArrowUpRight, MessageCircle, ChevronRight, Hand } from "lucide-react";

function Portrait({ p }: { p: Partial<Product> }) {
  const { hair, skin, cut, accessory, shirt } = look(p);
  if (p.face && p.photoConsent)
    return <img src={p.face} className="portrait" alt="Founder portrait" />;
  return (
    <svg className="portrait" viewBox="0 0 80 80" aria-label="Founder avatar">
      <circle cx="40" cy="40" r="40" fill="#ffdc97" />
      <ellipse cx="40" cy="80" rx="31" ry="23" fill={shirt} />
      <rect
        x="13"
        y="13"
        width="54"
        height={cut === "Bob" ? 50 : 38}
        rx="19"
        fill={hair}
      />
      <rect x="19" y="21" width="42" height="42" rx="18" fill={skin} />
      <ellipse cx="35" cy="20" rx="19" ry="9" fill={hair} />
      {cut === "Bun" && <circle cx="44" cy="9" r="11" fill={hair} />}
      {cut === "Curls" &&
        [19, 29, 39, 49, 59].map((n) => (
          <circle key={n} cx={n} cy={(n % 3) + 18} r="10" fill={hair} />
        ))}
      {accessory === "Cap" && (
        <path fill={shirt} d="M12 25 Q16 -5 55 7 Q66 11 68 25 L9 27Z" />
      )}
      {accessory === "Scarf" && (
        <path
          d="M22 60 Q40 70 58 60"
          stroke="#ffb833"
          strokeWidth="7"
          fill="none"
        />
      )}
      {[30, 50].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="40" rx="2.8" ry="4" fill="#312839" />
          {accessory === "Glasses" && (
            <rect
              x={x - 9}
              y="33"
              width="18"
              height="14"
              rx="5"
              stroke="#362533"
              strokeWidth="2"
              fill="none"
            />
          )}
        </g>
      ))}
      <path
        d="M35 51 Q40 56 45 51"
        stroke="#723935"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
export function Customize({
  p,
  update,
}: {
  p: Product;
  update: (v: Partial<Product>) => void;
}) {
  const style = look(p);
  const change = (v: Persona) => update({ ...p, ...v });
  return (
    <details className="col-span-2 mt-4">
      <summary className="cursor-pointer font-bold">
        Customize your founder
      </summary>
      <AvatarEditor p={p} change={change} />
      <label>
        Clothing
        <select
          value={style.outfit}
          onChange={(e) => change({ outfit: e.target.value })}
        >
          {["Hoodie", "Shirt", "Jacket", "Suit"].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <div className="flex gap-3 items-end">
        <Portrait p={p} />
        {(["skin", "hair", "shirt"] as const).map((k, i) => (
          <label className="grow" key={k}>
            {["Skin", "Hair", "Outfit"][i]}
            <input
              type="color"
              style={{ padding: 2, height: 35 }}
              value={style[k]}
              onChange={(e) => change({ [k]: e.target.value })}
            />
          </label>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {(["cut", "accessory"] as const).map((k, i) => (
          <label key={k}>
            {i ? "Accessory" : "Hairstyle"}
            <select
              value={style[k]}
              onChange={(e) => change({ [k]: e.target.value })}
            >
              {(i ? extras : cuts).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {(["pitch", "audience", "explanation"] as const).map((k, i) => (
        <label key={k}>
          {["Introductory pitch", "Who is it for?", "How does it work?"][i]}
          <textarea
            rows={2}
            maxLength={360}
            value={p[k] || ""}
            onChange={(e) => change({ [k]: e.target.value })}
          />
        </label>
      ))}
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-2 mt-2">
          {(["q", "a"] as const).map((k) => (
            <input
              key={k}
              aria-label={"FAQ " + (i + 1) + " " + k}
              placeholder={k === "q" ? "FAQ " + (i + 1) : "Answer"}
              maxLength={k === "q" ? 70 : 260}
              value={p.faq?.[i]?.[k] || ""}
              onChange={(e) => {
                const faq = Array.from(
                  { length: 3 },
                  (_, n) => p.faq?.[n] || { q: "", a: "" },
                );
                faq[i] = { ...faq[i], [k]: e.target.value };
                change({ faq });
              }}
            />
          ))}
        </div>
      ))}
    </details>
  );
}
export function Conversation({ p }: { p: Product }) {
  const guide=p.id==='guide'
 const script = useMemo(() => guide?{intro:"Hi, I’m your Venture Guide! Open Search to visit a product, or follow a path from the fountain to explore on foot.",choices:[
 {label:'How does this world work?',answer:'Take a path, find a sign and press E near a founder. Visiting a website marks it discovered.'},
 {label:'Where should I explore first?',answer:'Choose a product in Search. I’ll take you to the entrance, where you can meet its guide and visit the website.'},
 {label:'How do buildings grow?',answer:'Only recurring monthly revenue counts. Self-reported revenue can earn a Cottage. Higher tiers require verification.'},
 {label:'How can I list my own product?',answer:'Visit the red-roofed booth beside the fountain or select List your building. You can leave metrics private.'}]}:scripted.script(p), [p,guide]);
  const [topic, choose] = useState(-1),
    [shown, reveal] = useState(0);
  const sentence = topic < 0 ? script.intro : script.choices[topic].answer;
  const letters = Array.from(sentence);
  useEffect(() => {
    if (shown >= letters.length) {
      set({ speaking: false });
      return;
    }
    set({ speaking: true });
    const id = setInterval(() => reveal((n) => n + 1), 24);
    return () => {
      clearInterval(id);
      set({ speaking: false });
    };
  }, [sentence, shown >= letters.length]);
  function close() {
    set({ panel: "", speaking: false });
  }
  return (
    <div
      className="dialogue"
      role="dialog"
      aria-modal="true"
      aria-label={`Talk to ${p.founder}`}
    >
      <section>
        <div className="flex gap-3 items-center">
          <Portrait p={p} />
          <div className="grow">
            <strong>{p.founder}</strong>
            <small>
              {guide?"Welcome Plaza guide":p.status==="Editorial pick"?"Valley guide · Editorial pick":"Founder of "+p.name+" · "+p.status}
            </small>
          </div>
          <button title="Close conversation" onClick={close}>
            <X size={18} />
          </button>
        </div>
        <button
          className="speech"
          title="Show full answer"
          onClick={() => reveal(letters.length)}
        >
          {letters.slice(0, shown).join("")}
          {shown < letters.length ? "▏" : ""}
        </button>
        <div className="choices">
          {script.choices.map(({ label }, i) => (
            <button
              aria-pressed={topic === i}
              className={topic === i ? "current" : ""}
              key={i}
              onClick={() => {
                choose(i);
                reveal(0);
              }}
            >
              <ChevronRight aria-hidden size={16} /><span>{label}</span>
            </button>
          ))}
          {guide?<button className="primary" onClick={()=>set({panel:"Search",speaking:false})}>Search products</button>:<button className="primary" onClick={visit}>
            {p.status==="Editorial pick"?"Visit "+p.name:"Visit your product"} <ArrowUpRight size={16} />
          </button>}
          <button onClick={close}><Hand aria-hidden size={16}/>Goodbye</button>
        </div>
      </section>
    </div>
  );
}
