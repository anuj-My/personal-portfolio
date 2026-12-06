/** True on touch-first devices. There the last tap position sticks as "the pointer", so effects
 * that push particles away from the pointer would leave a permanent hole; they switch off instead. */
export const isTouch = () => typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches;
