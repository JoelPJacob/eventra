import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '../lib/utils';

/** <img> with lazy loading and a gradient fallback when the URL fails. */
export default function Img({ src, alt = '', className, ...rest }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={cn('grid place-items-center bg-linear-to-br from-brand-500 via-fuchsia-500 to-orange-400 text-white/80', className)}>
        <ImageOff className="size-6" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} {...rest} />;
}
