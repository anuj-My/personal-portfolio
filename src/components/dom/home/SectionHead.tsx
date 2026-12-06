import type { ReactNode } from "react";

/**
 * The one section heading pattern on the home page: display title on the left,
 * a short line on the right, bottoms aligned. Children of <Reveal> get the lift-in.
 */
export default function SectionHead({ title, line, id }: { title: ReactNode; line: ReactNode; id?: string }) {
  return (
    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <h2 id={id} className="reveal font-display text-mega font-bold tracking-[-0.01em]">
        {title}
      </h2>
      <p className="reveal max-w-sm text-lead text-fg-soft md:text-right">{line}</p>
    </div>
  );
}
