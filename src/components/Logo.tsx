import React from 'react';
import Image from 'next/image';

interface LogoProps {
  className?: string;
  size?: number;
}

export default function LogoAlternative({ className = '', size = 48 }: LogoProps) {
  return (
    <Image
      src="/kb_logo.jpeg"
      alt="KastaBola Logo"
      width={size}
      height={size}
      priority
      className={`object-contain rounded-full ${className}`.trim()}
    />
  );
}