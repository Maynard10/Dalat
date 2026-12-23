export type Spec = { k: string; v: string };
export type Faq = { q: string; a: string };
export type Child = { name: string; q: string };
export type Category = { id: string; slug: string; name: string; short: string; description: string; guide: string; image: string; children: Child[]; sort: number; visible: boolean; verified: boolean; count?: number };
export type Stock = "unconfirmed" | "in_stock" | "order" | "out";
export type Product = {
  id: string; sku: string; slug: string; name: string; brand: string | null; category_id: string | null; cat: string; cat_name: string;
  summary: string; description: string; guide: string; uses: string[]; specs: Spec[]; variant_label: string; variants: string[]; unit: string;
  price: number | null; old_price: number | null; stock: Stock; warranty: string; images: string[]; video: string; audience: string[]; seasons: string[]; keywords: string;
  faq: Faq[]; accessories: string[]; featured: boolean; is_new: boolean; visible: boolean; is_demo: boolean; safety: boolean; sort: number; created_at: Date; updated_at: Date;
  offer?: { slug: string; name: string; label: string } | null;
};
/** Bản rút gọn gửi xuống trình duyệt cho thẻ sản phẩm. */
export type Card = Pick<Product, "id" | "sku" | "slug" | "name" | "brand" | "cat" | "cat_name" | "summary" | "specs" | "variants" | "variant_label" | "unit" | "price" | "old_price" | "stock" | "is_new" | "is_demo"> & { image: string; offer: { slug: string; name: string; label: string } | null };
export type Banner = { id: string; slot: "announcement" | "hero" | "side"; eyebrow: string; title: string; body: string; cta_label: string; cta_href: string; image: string; image_mobile: string; theme: string; starts_at: Date | null; ends_at: Date | null; active: boolean; sort: number };
export type CampaignState = "draft" | "scheduled" | "running" | "paused" | "ended";
export type Campaign = { id: string; slug: string; name: string; tagline: string; intro: string; kind: string; discount_value: number; benefit: string; min_order: number; terms: string; banner: string; banner_mobile: string; theme: string; starts_at: Date; ends_at: Date; state: "draft" | "published" | "paused" | "ended"; placements: string[]; cta_label: string; voucher_enabled: boolean; voucher_limit: number | null; voucher_days: number; tracking_code: string; is_demo: boolean; status: CampaignState; product_ids: string[]; claimed: number; redeemed: number };
export type Article = { id: string; slug: string; title: string; excerpt: string; body: string; cover: string; topic: string; products: string[]; minutes: number; published: boolean; publish_at: Date; updated_at: Date };
export type QuoteItem = { key: string; slug?: string; name: string; spec: string; qty: number; unit: string; note?: string; image?: string };
