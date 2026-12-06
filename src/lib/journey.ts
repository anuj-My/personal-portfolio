/*
 * Shared by the Journey section (DOM) and canvas/Starfield (camera push) so both read the same scroll state.
 * The section is tall with a sticky screen inside; progress runs 0 → 1 while that screen is pinned.
 */

/** How far (world units) the camera pushes forward while the Journey is pinned. */
export const JOURNEY_PUSH = 16;

export function journeyProgress(section: HTMLElement, viewportH: number) {
  const r = section.getBoundingClientRect();
  const span = r.height - viewportH;
  return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
}

/** Depth layers in the Journey: the title, then one per chapter. */
export const JOURNEY_LAYERS = 4;

/**
 * The camera's position along the layers (0 = title in focus, 3 = last chapter) for pin progress p.
 * Each layer holds in focus for a while, then the camera flies to the next.
 */
export function journeyCamera(p: number) {
  const raw = p * (JOURNEY_LAYERS - 1);
  const k = Math.min(Math.floor(raw), JOURNEY_LAYERS - 2);
  const e = Math.min(1, Math.max(0, (raw - k - 0.3) / 0.55));
  return k + e * e * (3 - 2 * e);
}
