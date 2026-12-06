"use client";

import { PerspectiveCamera, View } from "@react-three/drei";
import { Three } from "@/components/canvas/tunnel";
import { BlockMark, ChromeMark, GlassMark, ParticleMark } from "@/components/canvas/logo/marks";

const options = [
  {
    name: "Glass monogram",
    idea: "Your initials cut from thick glass, bending the light that drifts behind them. Premium and quiet.",
    pairs: "Hero object: a glass shape that refracts the rays background.",
    Mark: GlassMark,
  },
  {
    name: "Chrome a",
    idea: "A mirror-polished a with one acid dot in orbit, the single loud moment. Bold and simple.",
    pairs: "Hero object: a chrome form that reflects each section's colour.",
    Mark: ChromeMark,
  },
  {
    name: "Block a",
    idea: "The a built from rounded blocks, with the last block in acid. It breaks apart and rebuilds itself. Says 'builds'.",
    pairs: "Hero object: blocks, like the cube we had, ending as the block @ at Contact.",
    Mark: BlockMark,
  },
  {
    name: "Particle ab",
    idea: "Your initials made of dust that dissolves and gathers again. Light and atmospheric.",
    pairs: "Hero object: the particle system, ending as the particle @.",
    Mark: ParticleMark,
  },
];

export default function LogoLab() {
  return (
    <>
      {/* drei Views take over rendering, so they live only on this page */}
      <Three>
        <View.Port />
      </Three>
      <ul className="grid gap-8 md:grid-cols-2">
        {options.map(({ name, idea, pairs, Mark }, i) => (
          <li key={name} className="overflow-hidden rounded-card border border-line">
            <View className="h-[380px] w-full">
              <PerspectiveCamera makeDefault position={[0, 0, 3.4]} fov={35} />
              <ambientLight intensity={0.4} />
              <directionalLight position={[2, 3, 4]} intensity={1.2} />
              <Mark />
            </View>
            <div className="flex flex-col gap-2 border-t border-line bg-surface p-6">
              <h2 className="font-display text-h3 font-semibold tracking-normal">
                {i + 1}. {name}
              </h2>
              <p className="text-copy text-fg-soft">{idea}</p>
              <p className="text-small text-muted">{pairs}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
