import WorkCard, { type Project } from "./WorkCard";
import Reveal from "@/components/dom/Reveal";
import SectionHead from "./SectionHead";

/*
 * Real projects (facts taken from the live sites). 
 * media: one item = a single still, several = a carousel. Videos: { type: "video", src, poster, alt }.
 * Gallery images are 1270×760 (Product Hunt size); set `aspect` if yours differ.
 */
const projects: Project[] = [
  {
    name: "ThumbFont",
    kind: "Live micro tool · thumbfont.com",
    line: "Type a YouTube title and see it in 28 free, bold fonts at once, with outline and shadow, checked at the size YouTube really shows it. Download a transparent PNG. No sign-up.",
    tags: ["Micro tool", "28 free fonts", "16 languages", "PNG export"],
    live: true,
    href: "https://thumbfont.com/",
    media: [
      { type: "image", src: "/images/work/thumbfont/1-hero.png", alt: "ThumbFont: your title in every free font, at once" },
      { type: "image", src: "/images/work/thumbfont/2-languages.png", alt: "ThumbFont works in Hindi, Bangla, Tamil, Urdu and more" },
      { type: "image", src: "/images/work/thumbfont/3-effects.png", alt: "Gold, neon, fire and chrome text effects in one tap" },
      { type: "image", src: "/images/work/thumbfont/4-tester.png", alt: "ThumbFont thumbnail tester" },
      { type: "image", src: "/images/work/thumbfont/5-phone.png", alt: "ThumbFont on a phone: free, no sign-up, runs in the browser" },
    ],
  },
  {
    name: "Chalo Trek",
    kind: "Booking platform",
    line: "Himalayan treks from verified organizers: pick a trek, choose a batch that fits your calendar, and book online with real dates, prices and seats left.",
    tags: ["Web app", "Live seats", "Online booking"],
    href: "https://chalotrek.vercel.app/",
    media: [{ type: "image", src: "/images/work/chalotrek/1-hero.png", alt: "Chalo Trek: Himalayan treks with real seats left" }],
  },
  {
    name: "Snow Village",
    kind: "Booking platform",
    line: "The site for Noida's indoor snow park: real snow at -10°C, open all year. A storybook home page, ticket booking with dynamic pricing, and SEO built in from metadata to structured data.",
    tags: ["Next.js", "TypeScript", "Booking APIs", "SEO"],
    href: "https://www.snowvillage.in/",
    media: [{ type: "image", src: "/images/work/snowvillage/1-hero.png", alt: "Snow Village: Noida's indoor snow park" }],
  },
];

/** Stop 1 of the particle journey: the field flows behind the cards. */
export default function Work() {
  return (
    <section id="work" data-shape="1" className="py-32 md:py-44">
      <div className="container-site flex flex-col gap-16">
        <Reveal>
          <SectionHead
            title={
              <>
                Featured <span className="text-brand">projects</span>
              </>
            }
            line="Products I've shipped and ideas I couldn't leave alone. Each one solves a real problem."
          />
        </Reveal>

        <ul className="grid gap-8 [perspective:1400px] md:grid-cols-2">
          {projects.map((p, i) => (
            <li key={p.name} className={i === 0 ? "md:col-span-2" : ""}>
              <WorkCard project={p} featured={i === 0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
