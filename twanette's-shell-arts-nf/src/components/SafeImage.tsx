import React from 'react';
import { useMediaUrl } from '../utils/dbStorage';

export default function SafeImage({ src, ...props }: React.ComponentPropsWithoutRef<'img'>) {
  const resolvedSrc = useMediaUrl(src);
  return <img src={resolvedSrc || undefined} {...props} />;
}
