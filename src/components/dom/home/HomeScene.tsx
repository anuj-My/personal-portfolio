"use client";

import { Three } from "@/components/canvas/tunnel";
import Starfield from "@/components/canvas/Starfield";
import ParticleMorph from "@/components/canvas/ParticleMorph";
import FooterWord from "@/components/canvas/FooterWord";
import DustText from "@/components/canvas/DustText";
import WhenNear from "@/components/canvas/WhenNear";
import AmbientGlow from "./AmbientGlow";

/** Sends the home 3D into the shared canvas: the depth flight (stars), the morphing object and the particle footer wordmark. */
export default function HomeScene() {
  return (
    <>
      <AmbientGlow />
      <Three>
        <Starfield />
        <ParticleMorph />
        <WhenNear selector='[data-dust="lab"]'>
          <DustText selector='[data-dust="lab"]' />
        </WhenNear>
        <WhenNear selector="[data-footer-word]">
          <FooterWord />
        </WhenNear>
      </Three>
    </>
  );
}
