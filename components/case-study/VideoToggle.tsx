import { Pause, Play } from "@phosphor-icons/react/ssr";

/** The round play or pause button in the bottom left corner of a video or a looping figure. */
export default function VideoToggle({
  playing,
  onToggle,
  label,
}: {
  playing: boolean;
  onToggle: () => void;
  label: string;
}) {
  const Icon = playing ? Pause : Play;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${playing ? "Pause" : "Play"} ${label}`}
      className="absolute bottom-2 left-2 z-10 grid size-8 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-signal"
    >
      <Icon aria-hidden weight="fill" className="size-3.5" />
    </button>
  );
}
