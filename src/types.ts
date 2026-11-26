export interface Product {
  id: number; title: string; description: string; category: string; price: number;
  discountPercentage: number; rating: number; stock: number; brand?: string;
  thumbnail: string; images: string[]; sku: string; warrantyInformation: string;
  shippingInformation: string; returnPolicy: string; minimumOrderQuantity: number;
  reviews: {rating: number; comment: string; date: string; reviewerName: string}[];
  dimensions: {width: number; height: number; depth: number}; weight: number;
}
export interface Category {slug: string; name: string}
