import "server-only";
import { isDemo, q } from "./db";
import { cached } from "./cache";
import { getSettings } from "./config";
import type { Article, Banner, Campaign, Card, Category, Product } from "./types";

/** Sản phẩm mẫu chỉ hiện khi chạy demo, hoặc khi bật SHOW_DEMO_DATA=true. */
export const showDemo = process.env.SHOW_DEMO_DATA ? process.env.SHOW_DEMO_DATA === "true" : isDemo;

const TTL = 20;
export const shop = () => cached("shop", TTL, getSettings);

export const statusSql = `case when c.state in ('draft','paused','ended') then c.state when now() < c.starts_at then 'scheduled' when now() >= c.ends_at then 'ended' else 'running' end`;
const campaignSql = `select c.*, ${statusSql} as status,
  coalesce((select jsonb_agg(product_id) from campaign_products where campaign_id=c.id),'[]') product_ids,
  (select count(*)::int from vouchers v where v.campaign_id=c.id and v.status<>'cancelled') claimed,
  (select count(*)::int from vouchers v where v.campaign_id=c.id and v.status='redeemed') redeemed
  from campaigns c`;
export const allCampaigns = () => q<Campaign>(campaignSql + " order by c.created_at desc");
/** Trạng thái tính bằng đồng hồ máy chủ ở mỗi lần đọc, nên chiến dịch tự chạy/tự tắt mà không cần deploy. */
export const liveCampaigns = () => cached("campaigns", 10, async () => (await allCampaigns()).filter((c) => c.status === "running")).then((l) => l.filter((c) => +new Date(c.ends_at) > Date.now()));

export const offerLabel = (c: Pick<Campaign, "kind" | "discount_value" | "benefit">) => {
  if (c.kind === "percent" && c.discount_value) return `Giảm ${c.discount_value}%`;
  if (c.kind === "amount" && c.discount_value) return `Giảm ${new Intl.NumberFormat("vi-VN").format(c.discount_value)}đ`;
  return { gift: "Tặng quà", combo: "Combo", bulk: "Mua nhiều giá tốt", trade: "Ưu đãi thợ", in_store: "Tại cửa hàng", min_order: "Theo giá trị đơn" }[c.kind] ?? "Ưu đãi";
};

export const getCategories = () => cached("cats", TTL, () => q<Category>(`select c.*, (select count(*)::int from products p where p.category_id=c.id and p.visible ${showDemo ? "" : "and not p.is_demo"}) count from categories c where c.visible order by c.sort, c.name`));

export const getProducts = () => cached("products", 10, async () => {
  const [rows, camps] = await Promise.all([
    q<Product>(`select p.*, coalesce(c.slug,'') cat, coalesce(c.name,'') cat_name from products p left join categories c on c.id=p.category_id where p.visible ${showDemo ? "" : "and not p.is_demo"} order by p.sort, p.name`),
    liveCampaigns(),
  ]);
  return rows.map((p) => {
    const c = camps.find((c) => c.product_ids.includes(p.id));
    if (!c) return { ...p, offer: null };
    let { price, old_price } = p;
    // Chỉ tính giá sau giảm khi có giá niêm yết thật và ưu đãi áp thẳng lên sản phẩm (không kèm điều kiện đơn tối thiểu hay voucher).
    if (price && !c.min_order && !c.voucher_enabled) {
      const cut = c.kind === "percent" ? Math.round((price * (100 - c.discount_value)) / 100 / 100) * 100 : c.kind === "amount" ? price - c.discount_value : price;
      if (cut > 0 && cut < price) { old_price = price; price = cut; }
    }
    return { ...p, price, old_price, offer: { slug: c.slug, name: c.name, label: offerLabel(c) } };
  });
});
export const getProduct = async (slug: string) => (await getProducts()).find((p) => p.slug === slug) ?? null;

export const toCard = (p: Product): Card => ({
  id: p.id, sku: p.sku, slug: p.slug, name: p.name, brand: p.brand, cat: p.cat, cat_name: p.cat_name, summary: p.summary, specs: p.specs.slice(0, 3), variants: p.variants, variant_label: p.variant_label,
  unit: p.unit, price: p.price, old_price: p.old_price && p.price && p.old_price > p.price ? p.old_price : null, stock: p.stock, is_new: p.is_new, is_demo: p.is_demo, image: p.images[0] ?? "", offer: p.offer ?? null,
});

export const getBanners = () => cached("banners", 10, () => q<Banner>("select * from banners where active order by sort, created_at")).then((l) => { const n = Date.now(); return l.filter((b) => (!b.starts_at || +new Date(b.starts_at) <= n) && (!b.ends_at || +new Date(b.ends_at) > n)); });
export const getArticles = () => cached("articles", TTL, () => q<Article>("select * from articles where published and publish_at<=now() order by publish_at desc, title"));

/** Mức quan tâm thật: đếm lượt xem và thêm báo giá 30 ngày gần nhất. Trả về rỗng khi chưa đủ dữ liệu để xếp hạng. */
export const popularSlugs = () => cached("popular", 300, async () => {
  const r = await q<{ item: string; n: number }>("select item, sum(case name when 'add_to_quote' then 3 else 1 end)::int n from events where name in ('view_item','add_to_quote') and item<>'' and created_at>now()-interval '30 days' group by item having count(distinct visitor_id)>=5 order by n desc limit 12");
  return r.length >= 4 ? r.map((x) => x.item) : [];
});
