import { FABRIC_IMAGES, SCENE_IMG, type GKind, type SceneK } from "../data/catalog";

export function ProductShot({
  kind,
  color,
  label,
}: {
  kind: GKind;
  color: string;
  label: string;
}) {
  const src = FABRIC_IMAGES[kind];
  return (
    <div
      className="an-shot"
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      style={{ backgroundColor: color }}
    >
      <img
        src={src}
        width={1200}
        height={1500}
        alt={label ? "" : `Grey ${kind} fabric study showing folds and weave in studio light`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

export function Scene({
  k,
  label,
  eager = false,
}: {
  k: SceneK;
  label: string;
  eager?: boolean;
}) {
  const s = SCENE_IMG[k];
  return (
    <img
      className="an-scene"
      src={s.src}
      width={s.w}
      height={s.h}
      alt={label}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      style={{
        objectPosition: s.pos,
        ...(s.scale ? { transform: `scale(${s.scale})`, transformOrigin: s.pos } : null),
      }}
    />
  );
}
