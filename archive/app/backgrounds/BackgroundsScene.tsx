"use client";

import { Three } from "@/components/canvas/tunnel";
import ShaderBackgrounds from "@/components/canvas/ShaderBackgrounds";

export default function BackgroundsScene() {
  return (
    <Three>
      <ShaderBackgrounds />
    </Three>
  );
}
