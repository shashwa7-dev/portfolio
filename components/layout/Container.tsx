import { cn } from "@/lib/utils";

type Props = {
  as?: "div" | "section" | "header" | "footer" | "main" | "nav";
  width?: "reading" | "wide";
  className?: string;
  children: React.ReactNode;
  id?: string;
};

export default function Container({
  as: Tag = "div",
  width = "reading",
  className,
  children,
  id,
}: Props) {
  return (
    <Tag
      id={id}
      className={cn(
        "mx-auto w-full px-gutter",
        width === "reading" ? "max-w-reading" : "max-w-[1080px]",
        className
      )}
    >
      {children}
    </Tag>
  );
}
