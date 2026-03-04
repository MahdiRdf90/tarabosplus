import React from "react";

export default function InteractiveGradient({ children }: { children?: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty("--x", `${x}px`);
    el.style.setProperty("--y", `${y}px`);
  };

  return (
    <section
      ref={ref}
      onMouseMove={onMove}
      className="relative overflow-hidden rounded-2xl border bg-gradient-brand/10"
      style={{
        backgroundImage: `radial-gradient(600px circle at var(--x, 50%) var(--y, 50%), hsl(var(--brand-purple) / 0.16), transparent 40%), var(--gradient-primary)` as unknown as string,
      }}
    >
      <div className="relative z-10">{children}</div>
      <div className="absolute inset-0 bg-background/30" />
    </section>
  );
}
