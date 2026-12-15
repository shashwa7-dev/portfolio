import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/**
 * The font sizes in tailwind.config.ts that tailwind-merge does not know on
 * its own (it knows the t-shirt sizes, `2xs` included). Unregistered, it reads
 * `text-body` as a colour, so `cn("text-body", "text-foreground")` would drop
 * one. Listed rather than imported, so the config stays out of the client
 * bundle; `lib/utils.test.ts` fails if a size in the config is missing here.
 */
export const CUSTOM_TEXT_SIZES = ["meta", "ui", "body", "reading", "row", "title", "numeral"] as const

const twMerge = extendTailwindMerge({
  extend: { theme: { text: [...CUSTOM_TEXT_SIZES] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
