import Reveal from "@/components/dom/Reveal";

/* Skills: the stack is factual (from Anuj's own background); the lines are portfolio copy. */
const skills: { title: string; line: string; tools: string[] }[] = [
  {
    title: "Frontend",
    line: "From a Figma file to production: responsive, accessible, typed end to end.",
    tools: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "shadcn/ui"],
  },
  {
    title: "3D and motion",
    line: "Scroll stories and WebGL scenes that guide the eye, like the flight you're on now.",
    tools: ["Three.js", "React Three Fiber", "GSAP", "GLSL shaders"],
  },
  {
    title: "Back end and data",
    line: "Enough of the server side to ship a whole feature, not just its face.",
    tools: ["Node.js", "Express", "Prisma", "PostgreSQL", "MongoDB", "Supabase", "Clerk"],
  },
  {
    title: "SEO, CMS and tooling",
    line: "The quiet parts that get a site found and keep it easy to change.",
    tools: ["SEO and structured data", "HubSpot CMS", "HubDB", "REST APIs", "Zod", "Git"],
  },
];

/** Skills: a typographic list. Stop 2 of the flight: the particle knot floats under the heading. */
export default function Services() {
  return (
    <section id="skills" data-shape="2" className="py-32 md:py-44">
      <Reveal className="container-site grid gap-16 lg:grid-cols-12">
        <div data-morph-anchor className="flex flex-col gap-6 lg:sticky lg:top-32 lg:col-span-5 lg:self-start">
          <h2 className="reveal font-display text-mega font-bold tracking-[-0.01em]">
            Skills <span className="text-brand">&amp;</span> stack
          </h2>
          <p className="reveal max-w-sm text-lead text-fg-soft">The tools I reach for every day, and what I actually do with them.</p>
        </div>

        <ul className="flex flex-col lg:col-span-7">
          {skills.map(({ title, line, tools }) => (
            <li key={title} className="reveal group flex flex-col gap-4 border-t border-line py-9 last:border-b">
              <h3 className="font-display text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] leading-none font-semibold tracking-[-0.01em] transition-colors duration-300 group-hover:text-brand">
                {title}
              </h3>
              <p className="max-w-lg text-copy text-fg-soft">{line}</p>
              <ul className="flex flex-wrap gap-2" aria-label={`${title} tools`}>
                {tools.map((t) => (
                  <li key={t} className="rounded-full border border-line px-3.5 py-1.5 text-small text-fg transition-colors duration-300 group-hover:border-lilac/40">
                    {t}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
