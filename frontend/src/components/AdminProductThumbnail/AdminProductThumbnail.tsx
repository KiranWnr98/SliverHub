import { useState } from 'react';

import { useProductImage } from '../../hooks/useProductMedia';
import type { Product } from '../../types';

export default function AdminProductThumbnail({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const imageUrl = useProductImage(product.image);
  const imageClassName = ['admin-product-thumb', className]
    .filter(Boolean)
    .join(' ');

  if (failedImage === product.image || !imageUrl) {
    return (
      <div
        className={`${imageClassName} admin-product-thumb-fallback`}
        role="img"
        aria-label={`${product.name} image unavailable`}
      >
        {product.name.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      className={imageClassName}
      src={imageUrl}
      alt={product.name}
      loading="lazy"
      onError={() => setFailedImage(product.image)}
    />
  );
}
