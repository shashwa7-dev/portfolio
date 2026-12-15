import { cn } from "@/lib/utils";

export default function Label({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "font-sans text-base font-normal text-muted-foreground",
        className
      )}
    >
      {children}
    </span>
  );
}
