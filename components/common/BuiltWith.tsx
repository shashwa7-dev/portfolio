import StackIcon, { type StackName } from "./StackIcon";

export default function BuiltWith({ stack }: { stack?: StackName[] }) {
  if (!stack?.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
      <span>Built with</span>
      {stack.map((name) => (
        <StackIcon key={name} name={name} size={16} showLabel={false} showTooltip />
      ))}
    </div>
  );
}
