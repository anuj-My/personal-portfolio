import FooterWordmark from "./FooterWordmark";

/*
 * The footer wordmark. The flat SVG (Atmos-style monoline letters) holds the space and is what
 * shows without WebGL or with reduced motion; on the home page canvas/FooterWord draws the same
 * letters as live dust over this box and sets data-live, which hides the SVG.
 */
export default function FooterParticles() {
  return (
    <div data-footer-word className="group relative left-1/2 w-[calc(100vw-2rem)] -translate-x-1/2 md:w-[calc(100vw-3rem)]">
      <FooterWordmark className="block h-auto w-full transition-opacity duration-700 group-data-[live]:opacity-0" />
    </div>
  );
}
