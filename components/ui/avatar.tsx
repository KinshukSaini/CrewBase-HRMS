"use client";

import { useState } from "react";
import { cn, initials } from "@/lib/utils";

const tints = [
  "bg-primary-soft text-primary",
  "bg-info-soft text-info",
  "bg-warning-soft text-warning",
  "bg-success-soft text-success",
  "bg-danger-soft text-danger",
];

const sizes = { sm: "size-7 text-xs", md: "size-9 text-xs", lg: "size-12 text-sm" };

export function Avatar({ name, src, size = "md" }: { name: string; src?: string | null; size?: keyof typeof sizes }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && src !== failedSrc);

  if (showImage && src) {
    return (
      // External OAuth avatar URLs vary by provider; native img avoids configuring remotePatterns for external hosts.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailedSrc(src)}
        className={cn("shrink-0 rounded-full object-cover", sizes[size])}
      />
    );
  }

  const tint = tints[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % tints.length];
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-semibold", tint, sizes[size])}>
      {initials(name)}
    </span>
  );
}
