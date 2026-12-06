"use client"; // error boundaries must be client components

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import StatusPage from "@/components/dom/StatusPage";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <title>Something broke · anujbuilds.dev</title>
      <StatusPage
        big="oops"
        broken
        title={
          <>
            Something <span className="text-brand">broke</span>.
          </>
        }
        line="A part of this page failed to load. That one's on me, not you. Try again, or head back home."
        actions={
          <>
            <Button size="lg" onClick={() => retry()}>
              <RotateCw aria-hidden className="size-4" />
              Try again
            </Button>
            <ButtonLink href="/" variant="secondary" size="lg">
              Back home
            </ButtonLink>
          </>
        }
      />
    </>
  );
}
