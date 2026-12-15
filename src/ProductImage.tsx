import { FALLBACK_IMAGE } from '@/data/fallback';

interface Props {
  src: string;
  alt: string;
  className?: string;
}

export default function ProductImage({ src, alt, className = '' }: Props) {
  return (
    <img
      src={src || FALLBACK_IMAGE}
      alt={alt}
      loading="lazy"
      draggable={false}
      className={className}
      onError={(e) => {
        const img = e.currentTarget;
        if (img.src !== FALLBACK_IMAGE) img.src = FALLBACK_IMAGE;
      }}
    />
  );
}
