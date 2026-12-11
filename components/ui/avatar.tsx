import { cn, initials } from "@/lib/utils";

const tints = [
  "bg-primary-soft text-primary",
  "bg-info-soft text-info",
  "bg-warning-soft text-warning",
  "bg-success-soft text-success",
  "bg-danger-soft text-danger",
];

const sizes = { sm: "size-7 text-[11px]", md: "size-9 text-xs", lg: "size-12 text-sm" };

export function Avatar({ name, size = "md" }: { name: string; size?: keyof typeof sizes }) {
  const tint = tints[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % tints.length];
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-semibold", tint, sizes[size])}>
      {initials(name)}
    </span>
  );
}
