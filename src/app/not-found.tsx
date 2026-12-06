import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import StatusPage from "@/components/dom/StatusPage";

export const metadata: Metadata = { title: "Lost in space · anujbuilds.dev", robots: { index: false } };

export default function NotFound() {
  return (
    <StatusPage
      big="404"
      title={
        <>
          Lost in <span className="text-brand">space</span>.
        </>
      }
      line="This page drifted off, or it never existed. Everything else is right where you left it."
      actions={
        <>
          <ButtonLink href="/" size="lg">
            Back home
          </ButtonLink>
          <ButtonLink href="/#work" variant="secondary" size="lg">
            See my work
            <ArrowUpRight aria-hidden className="size-4" />
          </ButtonLink>
        </>
      }
    />
  );
}
