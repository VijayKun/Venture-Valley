import { useState, useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Persona, Product } from "./data";
import Founder from "./Founder";

export function AvatarEditor({
  p,
  change,
}: {
  p: Product;
  change: (v: Persona) => void;
}) {
  const [pose, play] = useState("Idle"),
    [photo, load] = useState<File | null>(null),
    [ready, done] = useState(false),
    [error, warn] = useState("");
  const [zoom, scale] = useState(1.25),
    [x, pan] = useState(50),
    [y, tilt] = useState(38),
    [consent, agree] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    picker = useRef<HTMLInputElement>(null),
    img = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo),
      image = new Image();
    image.onload = () => {
      img.current = image;
      done(true);
    };
    image.onerror = () => warn("Unable to read image. Try a PNG or JPEG.");
    image.src = url;
    return () => {
      URL.revokeObjectURL(url);
      image.onload = null;
      image.onerror = null;
      img.current = null;
    };
  }, [photo]);
  useEffect(() => {
    const el = canvas.current,
      image = img.current;
    if (!el || !image || !ready) return;
    const g = el.getContext("2d")!,
      size = Math.min(image.width, image.height) / zoom;
    g.clearRect(0, 0, 256, 256);
    g.drawImage(
      image,
      ((image.width - size) * x) / 100,
      ((image.height - size) * y) / 100,
      size,
      size,
      0,
      0,
      256,
      256,
    );
  }, [ready, x, y, zoom]);
  function reset() {
    done(false);
    load(null);
    agree(false);
    warn("");
    if (picker.current) picker.current.value = "";
  }
  function apply() {
    if (!canvas.current || !consent || !ready) return;
    const el = canvas.current,
      g = el.getContext("2d")!;
    g.save();
    g.globalCompositeOperation = "destination-in";
    const blend = g.createRadialGradient(128, 128, 88, 128, 128, 128);
    blend.addColorStop(0, "#fff");
    blend.addColorStop(1, "#fff0");
    g.fillStyle = blend;
    g.fillRect(0, 0, 256, 256);
    g.restore();
    change({ face: el.toDataURL("image/webp", 0.84), photoConsent: true });
    reset();
  }
  return (
    <>
      <div className="avatarStage">
        <Canvas camera={{ position: [0, 1.3, 3.6], fov: 36 }} dpr={1}>
          <hemisphereLight intensity={2} />
          <directionalLight position={[2, 5, 4]} intensity={2} />
          <Founder p={p} i={-2} preview={pose} />
          <OrbitControls
            target={[0, 1, 0]}
            enablePan={false}
            minDistance={1.65}
            maxDistance={5}
          />
        </Canvas>
      </div>
      <div className="poses">
        {["Idle", "Wave", "Walk", "Talk"].map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={pose === v}
            onClick={() => play(v)}
          >
            {v}
          </button>
        ))}
      </div>
      <small>Drag to rotate your founder. Scroll or pinch to zoom.</small>
      <label>
        {p.face ? "Replace face photo" : "Face photo · optional"}
        <input
          type="file"
          ref={picker}
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            done(false);
            agree(false);
            warn("");
            scale(1.25);
            pan(50);
            tilt(38);
            if (
              file.size > 12000000 ||
              !["image/jpeg", "image/png", "image/webp"].includes(file.type)
            ) {
              reset();
              warn("Use a JPEG, PNG or WebP up to 12 MB.");
              return;
            }
            load(file);
          }}
        />
      </label>
      <small>
        Use a clear front-facing portrait. Only the cropped face is saved.
      </small>
      {error && <p role="alert">{error}</p>}
      {photo && (
        <div className="cropper">
          <canvas ref={canvas} width="256" height="256" />
          <small>Center your eyes just above the middle of the circle.</small>
          {["Zoom", "Horizontal", "Vertical"].map((k, i) => (
            <label key={k}>
              {k}
              <input
                type="range"
                min={i ? 0 : 1}
                max={i ? 100 : 6}
                step={i ? 1 : 0.01}
                value={[zoom, x, y][i]}
                onChange={(e) => [scale, pan, tilt][i](Number(e.target.value))}
              />
            </label>
          ))}
          <label className="consent">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => agree(e.target.checked)}
            />
            I have permission to use this photograph and understand that my
            avatar will be publicly visible when my listing is published.
          </label>
          <div className="flex gap-2 mt-2">
            <button
              type="button"
              disabled={!ready || !consent}
              className="primary"
              onClick={apply}
            >
              Apply crop
            </button>
            <button type="button" onClick={reset}>
              Cancel
            </button>
          </div>
          <input
            className="pendingPhoto"
            required
            value=""
            onChange={() => {}}
            aria-label="Apply or cancel the photo crop"
            onInvalid={(e) => {
              e.preventDefault();
              e.currentTarget.closest("details")?.setAttribute("open", "");
              e.currentTarget.scrollIntoView({ block: "center" });
              warn("Apply the crop or cancel before continuing.");
            }}
          />
        </div>
      )}
      {p.face && (
        <button
          type="button"
          onClick={() => {
            reset();
            change({ face: undefined, photoConsent: false });
          }}
        >
          Remove photo
        </button>
      )}
    </>
  );
}
