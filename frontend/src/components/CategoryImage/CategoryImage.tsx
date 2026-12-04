import { useState, type CSSProperties } from 'react';

import { useProductImage } from '../../hooks/useProductMedia';

const fallbackImage =
  'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 160 120%22%3E%3Crect width=%22160%22 height=%22120%22 fill=%22%23f2eee8%22/%3E%3Ccircle cx=%2280%22 cy=%2242%22 r=%2210%22 fill=%22%23d8c6a5%22/%3E%3Cpath d=%22M42 84l22-24 15 16 15-18 25 26%22 fill=%22none%22 stroke=%22%23b68a4d%22 stroke-width=%224%22/%3E%3C/svg%3E';

export default function CategoryImage({
  image,
  alt,
  className,
  loading = 'lazy',
  style,
}: {
  image: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  style?: CSSProperties;
}) {
  const imageUrl = useProductImage(image);
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const resolvedImage = failedImage === image ? null : imageUrl;

  return (
    <img
      className={className}
      src={resolvedImage || fallbackImage}
      alt={alt}
      loading={loading}
      style={style}
      onError={() => setFailedImage(image)}
    />
  );
}
