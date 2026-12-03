"use client";

import React from "react";
import { User2 } from "lucide-react";

interface UserAvatarProps {
  src?: string | null;
  alt?: string;
  sizeClassName?: string;
  iconClassName?: string;
}

export function UserAvatar({
  src,
  alt = "Avatar",
  sizeClassName = "w-4 h-4",
  iconClassName = "w-3.5 h-3.5 text-brand-volt shrink-0",
}: UserAvatarProps) {
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return <User2 className={iconClassName} />;
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setHasError(true)}
      referrerPolicy="no-referrer"
      className={`${sizeClassName} rounded-full object-cover border border-brand-volt/40 shrink-0`}
    />
  );
}