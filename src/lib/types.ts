export type Availability = 'in_stock' | 'limited' | 'on_request' | 'out_of_stock';
export interface Spec { label: string; value: string }
export interface Product {
  id: number; category_id: number | null; slug: string; name: string; short_description: string | null; description: string | null;
  image: string | null; gallery: string[]; price: number | null; currency: string; unit: string; min_order: string | null; stock_quantity: string | null;
  availability: Availability; specifications: Spec[]; packaging: string | null; shipping_info: string | null; featured: boolean;
  seo_title: string | null; seo_description: string | null; views: number; category_name: string | null; category_slug: string | null;
}
export interface Category { id: number; slug: string; name: string; description: string | null; image: string | null; sort_order: number; product_count?: number }
export interface PageLink { id: number; slug: string; title: string }
export interface Page extends PageLink { content: string | null; hero_image: string | null; seo_title: string | null; seo_description: string | null; updated_at: string }
export type Settings = Record<string, any>;
export interface SiteData { settings: Settings; ui: Record<string, string>; categories: Category[]; pages: PageLink[]; lang: string }
export interface ListItem { id: number; slug: string; name: string; image: string | null; unit: string; quantity?: string }
