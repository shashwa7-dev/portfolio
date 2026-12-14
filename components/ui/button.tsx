import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/**
 * The one CTA on the site. `default`, `secondary` and `outline` are tactile:
 * they carry `btn-tactile`, and the paint (fill, bevel, edge, 1px press,
 * focus ring) is the unlayered "Tactile button" block in app/globals.css,
 * picked per variant through `data-variant`. Read that block before changing
 * a colour here: there are none to change, by design.
 *
 * `ghost`, `link` and `destructive` stay flat shadcn variants. Nothing uses
 * them as a CTA today; the API keeps them.
 *
 * Sizes: `sm` 32px, `default` 36px, `lg` 40px, all at `text-sm` (13px on
 * this scale, which has no 14px step); `xl` 48px at `text-body` (16px) on
 * desktop, `--h-xl` on phones (44 to 52.8px), with an 11px radius set in the
 * tactile block (Say hi's two buttons).
 *
 * The font size lives on each size, not the base, so each size names exactly
 * one. `cn` (lib/utils.ts) now registers the custom scale with
 * tailwind-merge, which once read `text-body` as a colour and let a base
 * `text-sm` survive beside it (and win, by the stylesheet's alphabetical
 * order); keeping one size per size does not depend on that.
 *
 * Because that CSS block is unlayered, a Tailwind class passed through
 * `className` cannot override what it sets on a tactile button: colour,
 * background, border, radius, opacity, position, transition. Layout classes
 * (margin, self-*, gap, width) and `select-text` work as usual.
 */
const flat =
  "rounded-md transition-colors duration-fast ease-out focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 font-medium whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-default [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "btn-tactile",
        secondary: "btn-tactile",
        outline: "btn-tactile",
        destructive: cn(
          flat,
          "bg-destructive text-destructive-foreground hover:bg-destructive/90"
        ),
        ghost: cn(flat, "hover:bg-muted hover:text-foreground"),
        link: cn(flat, "text-foreground underline-offset-4 hover:underline"),
      },
      size: {
        default: "h-9 px-4 text-sm",
        xs: "h-7 gap-1 px-2.5 text-sm [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 px-5 text-sm",
        xl: "h-(--h-xl) gap-2.5 px-6 text-body",
        icon: "size-9 text-sm",
        "icon-xs": "size-7 text-sm [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 text-sm [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-10 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
