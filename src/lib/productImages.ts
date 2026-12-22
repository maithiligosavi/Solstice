import flatsImg from '@/assets/flats.jpg';
import heelsImg from '@/assets/heels.avif';

const LOCAL_PRODUCT_ASSETS: Record<string, string> = {
  'asset:heels': heelsImg,
  'asset:flats': flatsImg,
};

export function resolveProductImage(image: string): string {
  return LOCAL_PRODUCT_ASSETS[image] ?? image;
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function calculateDiscountPercent(
  price: number,
  originalPrice: number | null
): number {
  if (!originalPrice || originalPrice <= price) {
    return 0;
  }
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function slugifyProductName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getProductPath(product: { id: number; name: string }): string {
  const slug = slugifyProductName(product.name);
  return slug ? `/product/${product.id}-${slug}` : `/product/${product.id}`;
}
