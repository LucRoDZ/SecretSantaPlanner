const KEYFRAMES = "@keyframes santa-snow-fall{from{transform:translate3d(0,-10vh,0)}to{transform:translate3d(24px,110vh,0)}}";

const FLAKES = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  size: 3 + (i % 3) * 2,
  duration: 7 + (i % 5) * 2,
  delay: -((i * 1.7) % 9),
  opacity: 0.5 + (i % 4) * 0.1,
}));

/** A few flakes drifting down in pure CSS. Decorative only. */
export function Snow() {
  return (
    <div aria-hidden data-testid="snow" className="pointer-events-none absolute inset-0 overflow-hidden">
      <style>{KEYFRAMES}</style>
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="absolute top-0 rounded-full bg-surface-3"
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animation: `santa-snow-fall ${f.duration}s linear ${f.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
