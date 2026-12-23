import { connection } from "next/server";
import { Announce, Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { BottomNav } from "@/components/site/bottom-nav";
import { ClientRoot } from "@/components/site/client-root";
import { MeProvider } from "@/components/account/me";
import { currentCustomer } from "@/lib/customer";
import { Tags } from "@/components/site/tags";
import { CompareBar } from "@/components/shop/compare-bar";
import { getBanners, getCategories, liveCampaigns, shop } from "@/lib/catalog";
import { phoneFmt } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const [s, cats, banners, live, me] = await Promise.all([shop(), getCategories(), getBanners(), liveCampaigns(), currentCustomer()]);
  const notes = [...live.filter((c) => c.placements.includes("bar")).map((c) => ({ id: c.id, title: c.name + (c.benefit ? ": " + c.benefit : ""), cta_label: c.cta_label, cta_href: "/khuyen-mai/" + c.slug })), ...banners.filter((b) => b.slot === "announcement").map(({ id, title, cta_label, cta_href }) => ({ id, title, cta_label, cta_href }))];
  return (
    <MeProvider me={me}><div className="flex flex-col min-h-dvh">
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:top-2 focus:left-2 focus:bg-yellow-500 focus:text-petrol-900 focus:font-bold focus:px-4 focus:py-3">Đến nội dung chính</a>
      <Announce notes={notes} />
      <Header cats={cats.map((c) => ({ slug: c.slug, name: c.name, short: c.short, image: c.image, children: c.children, count: c.count ?? 0 }))} phone={s.phone} phoneText={phoneFmt(s.phone)} hasPromo={live.length > 0} />
      <main id="noi-dung" tabIndex={-1} className="outline-none !shadow-none">{children}</main>
      <Footer s={s} cats={cats} />
      <CompareBar />
      <BottomNav />
      <ClientRoot />
      <Tags />
    </div></MeProvider>
  );
}
