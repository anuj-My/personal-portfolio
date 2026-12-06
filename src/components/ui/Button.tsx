import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "lilac" | "acid" | "ink" | "night";
type Size = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap " +
  "transition-[background-color,border-color,color,transform] duration-200 ease-out " +
  "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  /* Theme pill (ink on light, paper on dark) that turns lilac on hover: the main call to action */
  primary: "bg-fg text-ground hover:bg-lilac hover:text-ink",
  secondary: "border border-line-strong bg-transparent text-fg hover:border-fg",
  lilac: "bg-lilac text-ink hover:bg-ink hover:text-lilac",
  acid: "bg-acid text-ink hover:bg-ink hover:text-acid",
  /* For coloured (flood) sections: always ink, whatever the theme */
  ink: "bg-ink text-paper hover:bg-lilac hover:text-ink",
  /* On the always-dark night band */
  night: "border border-night-line bg-night-raised text-night-fg hover:border-night-muted",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-[15px]",
  lg: "h-13 px-7 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

/** Button-styled link (internal or external). */
export function ButtonLink({ variant, size, className, children, ...rest }: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

/** Real <button>. */
export function Button({ variant, size, className, children, ...rest }: Common & ComponentProps<"button">) {
  return (
    <button className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </button>
  );
}
