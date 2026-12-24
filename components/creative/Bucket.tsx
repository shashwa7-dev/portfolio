/** An ink-line paint bucket. Its paint is `--paint`, set by whoever holds it. */
export default function Bucket() {
  return (
    <svg viewBox="0 0 60 72" aria-hidden>
      <g stroke="#0d0c0b" strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
        <path d="M8 25C10 3 50 3 52 25" fill="none" />
        <path d="M8 25l4 38q18 8 36 0l4-38z" fill="#ece9e2" />
        <path d="M41 40l-5 22M46 38l-5 22" strokeWidth={1.6} />
        <ellipse cx={30} cy={25} rx={22} ry={7.5} fill="#8d8a84" />
        <path d="M12 26c0 4 3 5 3 9s1 9 4 9 3-5 4-8 4-2 4 3 1 15 4 15 4-9 4-15 3-3 5-6 7-3 8-7c-6 6-30 6-36 0z" fill="var(--paint)" />
        <path data-crown d="M13 26C13 19 11 15 9 11c5 2 7 5 9 8 0-7 0-12-2-17 5 4 7 9 8 14 1-8 3-14 6-20 3 6 5 12 6 20 1-5 3-10 8-14-2 5-2 10-2 17 2-3 4-6 9-8-2 4-4 8-4 15z" fill="var(--paint)" />
        <ellipse data-top cx={30} cy={25.5} rx={18.5} ry={5.3} fill="var(--paint)" />
      </g>
    </svg>
  );
}
