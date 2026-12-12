/**
 * The ticker's pause control: what the button says (the strip itself is the
 * button; it shows no icon). The control
 * exists because hover is the only other way to stop the drift, and touch and
 * keyboard users have no hover (WCAG 2.2.2: moving content must be pausable).
 */
export function tickerControl(paused: boolean): { label: string } {
  return paused ? { label: "Play the strip" } : { label: "Pause the strip" };
}
