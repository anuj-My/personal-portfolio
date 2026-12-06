/** Placeholder wordmark until the logo is designed. Size follows the parent's font-size. */
export default function Wordmark({ onColor = false }: { onColor?: boolean }) {
  return (
    <span className="font-display font-semibold tracking-normal">
      anuj<span className={onColor ? "text-ink" : "text-brand"}>builds</span>
      <span className={onColor ? "text-ink/60" : "text-muted"}>.dev</span>
    </span>
  );
}
