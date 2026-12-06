import HomeScene from "@/components/dom/home/HomeScene";
import Hero from "@/components/dom/home/Hero";
import Statement from "@/components/dom/home/Statement";
import Work from "@/components/dom/home/Work";
import Services from "@/components/dom/home/Services";
import Process from "@/components/dom/home/Process";
import Lab from "@/components/dom/home/Lab";
import Contact from "@/components/dom/home/Contact";
import Footer from "@/components/dom/Footer";
import { site } from "@/lib/site";

// tells search engines who the site belongs to (no phone number or personal email, ever)
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  email: `mailto:${site.email}`,
  jobTitle: "Web developer",
  sameAs: [site.github, site.linkedin],
  knowsAbout: ["Web development", "Next.js", "React", "TypeScript", "Three.js", "WebGL", "GSAP"],
};

/*
 * 3D stops (data-shape): Hero 0 · Projects 1 · Skills 2 · Experience 3 · Lab 4 · Contact 5.
 * The Statement sits between stops, where the particles are mid-morph.
 */
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <span id="top" />
      <HomeScene />
      <Hero />
      <Statement />
      <Work />
      <Services />
      <Process />
      <Lab />
      <Contact />
      <Footer />
    </>
  );
}
