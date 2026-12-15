export function SpecList({ children }: { children: React.ReactNode }) {
  return <ul className="space-y-entry">{children}</ul>;
}

export function SpecRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li className="grid gap-caption sm:grid-cols-[5rem_1fr] sm:gap-4 sm:items-baseline">
      <span className="text-sm text-subtle">
        {label}
      </span>
      <div className="min-w-0">{children}</div>
    </li>
  );
}
