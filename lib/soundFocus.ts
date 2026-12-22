/**
 * One thing plays at a time. Whoever starts calls `takeSound` with a way to
 * stop it, which stops whatever held the sound before; the dock player
 * (`components/SiteMusic.tsx`) and the homepage timeline use it.
 */
let holder: { owner: string; stop: () => void } | null = null;

export function takeSound(owner: string, stop: () => void): void {
  const previous = holder;
  holder = { owner, stop };
  if (previous && previous.owner !== owner) previous.stop();
}

/** Gives the sound up. Does nothing if another owner has taken it since. */
export function releaseSound(owner: string): void {
  if (holder?.owner === owner) holder = null;
}

/** Whether someone other than `owner` is playing. */
export function soundTaken(owner: string): boolean {
  return holder !== null && holder.owner !== owner;
}
