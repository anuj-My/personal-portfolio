import type { Metadata } from "next";
import LogoLab from "./LogoLab";

/* TEMPORARY: 3D logo options. Delete this route once a logo is picked. */

export const metadata: Metadata = { title: "3D logo options", robots: { index: false } };

export default function Logo3dPage() {
  return (
    <section className="container-site flex flex-col gap-10 pt-36 pb-24">
      <div className="flex flex-col gap-4">
        <h1 className="text-h2 font-bold">3D logo options</h1>
        <p className="max-w-2xl text-lead text-fg-soft">
          Four live marks, built from the real Clash Display letters. Each one is also a material for the object that travels down the home page and ends as
          the @, so picking the logo picks the hero too. Move your cursor over them.
        </p>
      </div>
      <LogoLab />
    </section>
  );
}
