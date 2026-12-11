import { AdBannerFrame } from "@/components/ads/AdBannerFrame";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Swords } from "lucide-react";
import { getMessages } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { getAllContent, getAllContentPaths, getContent, getDynamicNavigation, type ContentItem } from "@/lib/content";
import { Breadcrumbs, JsonLd, WikiSidebar, localizeHref } from "@/components/site";
import { AdBanner } from "@/components/ads/AdBanner";
import { DismissibleStickyBanner } from "@/components/ads/DismissibleStickyBanner";
import { MobileTOC, SidebarTOC } from "@/components/table-of-contents";
import { CONTENT_TYPES } from "@/config/navigation";
import { routing, type Locale } from "@/i18n/routing";
import en from "@/locales/en.json";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bbport.wiki";
const AD_STICKY = process.env.NEXT_PUBLIC_AD_MOBILE_320X50;
const AD_INARTICLE = process.env.NEXT_PUBLIC_AD_BANNER_300X250;
const AD_FOOT = process.env.NEXT_PUBLIC_AD_BANNER_728X90;
const AD_SIDEBAR_600 = process.env.NEXT_PUBLIC_AD_SIDEBAR_160X600;
const AD_SIDEBAR_300 = process.env.NEXT_PUBLIC_AD_SIDEBAR_160X300;
type Messages = typeof en;

function languageAlternates(pathname: string) {
  const langs = Object.fromEntries(routing.locales.map((locale) => [locale, locale === "en" ? pathname : `/${locale}${pathname}`]));
  langs["x-default"] = routing.defaultLocale === "en" ? pathname : `/${routing.defaultLocale}${pathname}`;
  return langs;
}

export async function generateStaticParams() {
  const paths = await getAllContentPaths("en");
  const listingPages = CONTENT_TYPES.map((ct) => ({ slug: [ct] }));
  return [...listingPages, ...paths.map((item) => ({ slug: [item.contentType, ...item.slug] }))];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string[] }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const messages = (await getMessages({ locale })) as Messages;
  if (slug.length === 1 && CONTENT_TYPES.includes(slug[0])) {
    const ct = slug[0];
    const ctTitle = ct.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const ctMessages = (messages as unknown as Record<string, Record<string, string>>)[ct];
    const title = ctMessages?.overviewTitle || `${ctTitle} — Bloodborne PC`;
    const description = ctMessages?.overviewDescription || `Browse all ${ctTitle.toLowerCase()} for playing Skate 3 in your browser.`;
    return { title, description, ...(locale !== "en" ? { robots: { index: false, follow: true } } : {}), alternates: { canonical: `/${ct}`, languages: { en: `/${ct}`, "x-default": `/${ct}` } }, openGraph: { title, description, url: `${siteUrl}/${ct}`, images: [`${siteUrl}/images/hero.webp`] } };
  }
  const [contentType, ...articleSlug] = slug;
  const item = await getContent(contentType, articleSlug, locale);
  if (!item) return { title: "Not Found" };
  const pathname = `/${contentType}/${articleSlug.join("/")}`;
  const image = item.metadata.image?.startsWith("http") ? item.metadata.image : `${siteUrl}${item.metadata.image ?? "/images/hero.webp"}`;
  const fullTitle = item.metadata.title.length >= 45 ? item.metadata.title : `${item.metadata.title} — bbport Wiki`;
  return { title: fullTitle, ...(locale !== "en" ? { robots: { index: false, follow: true } } : {}), description: item.metadata.description, alternates: { canonical: pathname, languages: { en: pathname, "x-default": pathname } }, openGraph: { type: "article", title: item.metadata.title, description: item.metadata.description, url: `${siteUrl}${pathname}`, images: [image] }, twitter: { card: "summary_large_image", images: [image] } };
}

export default async function SlugPage({ params }: { params: Promise<{ locale: Locale; slug: string[] }> }) {
  const { locale, slug } = await params;
  const navGroups = getDynamicNavigation(locale);
  if (slug.length === 1) return <NavigationPage locale={locale} contentType={slug[0]} navGroups={navGroups} />;
  return <DetailPage locale={locale} contentType={slug[0]} slug={slug.slice(1)} navGroups={navGroups} />;
}

async function NavigationPage({ locale, contentType, navGroups }: { locale: Locale; contentType: string; navGroups: import("@/lib/content").NavGroup[] }) {
  if (!CONTENT_TYPES.includes(contentType)) notFound();
  const messages = (await getMessages({ locale })) as Messages;
  const items = await getAllContent(contentType, locale);
  const listData = { "@context": "https://schema.org", "@type": "ItemList", name: `${contentType} — Bloodborne PC`, itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, url: `${siteUrl}/${contentType}/${item.slug}`, name: item.metadata.title })) };

  // 读取分类标题（优先用 locale JSON 里的，没有就转 slug）
  const sectionTitle = (messages as unknown as Record<string, Record<string, string>>)[contentType]?.overviewTitle
    || contentType.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const sectionDesc = (messages as unknown as Record<string, Record<string, string>>)[contentType]?.overviewDescription || "";

  return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><JsonLd data={listData} /><div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_300px] [&>*]:min-w-0"><article className="min-w-0"><Breadcrumbs items={[{ label: messages.shared.home, href: localizeHref("/", locale) }, { label: sectionTitle }]} /><h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">{sectionTitle}</h1>{sectionDesc && <p className="mt-5 text-lg leading-8 text-muted-foreground">{sectionDesc}</p>}{items.length > 0 && <><div className="mt-10 grid gap-4 sm:grid-cols-2">{items.map((item) => <Link key={`/${contentType}/${item.slug}`} href={localizeHref(`/${contentType}/${item.slug}`, locale)} className="group rounded-2xl border border-border bg-card/70 p-5 transition hover:-translate-y-0.5 hover:border-[hsl(var(--nav-theme-light))]"><div className="mb-4 flex items-center justify-between gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-muted text-[hsl(var(--nav-theme))]"><Swords className="h-5 w-5" /></span>{item.metadata.badge && <Badge variant="secondary">{item.metadata.badge}</Badge>}</div><h3 className="text-lg font-bold text-foreground group-hover:text-[hsl(var(--nav-theme))]">{item.metadata.title}</h3><p className="mt-2 min-h-[3rem] text-sm leading-6 text-muted-foreground">{item.metadata.description}</p><span className="mt-4 inline-flex items-center text-sm font-semibold text-[hsl(var(--nav-theme))]">{messages.shared.readMore}<ChevronRight className="ml-1 h-4 w-4" /></span></Link>)}</div></>}{items.length === 0 && <p className="mt-8 text-muted-foreground">{messages.shared.noGuidesAvailable}</p>}</article><WikiSidebar locale={locale} navGroups={navGroups} currentPath={`/${contentType}`} /></div></main>;
}

async function DetailPage({ locale, contentType, slug, navGroups }: { locale: Locale; contentType: string; slug: string[]; navGroups: import("@/lib/content").NavGroup[] }) {
  if (!CONTENT_TYPES.includes(contentType)) notFound();
  const messages = (await getMessages({ locale })) as Messages;
  const item = await getContent(contentType, slug, locale);
  if (!item) notFound();
  const pathname = `/${contentType}/${slug.join("/")}`;
  const tocLabel = messages.shared.tableOfContents || messages.shared.inThisSection || "Table of Contents";
  const sectionLabel = contentType.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const articleData = { "@context": "https://schema.org", "@type": "Article", headline: item.metadata.title, description: item.metadata.description, image: `${siteUrl}${item.metadata.image ?? "/images/hero.webp"}`, datePublished: item.metadata.date, dateModified: item.metadata.lastModified ?? item.metadata.date, mainEntityOfPage: `${siteUrl}${pathname}`, author: { "@type": "Organization", name: "Bloodborne PC Wiki" }, publisher: { "@type": "Organization", name: "Bloodborne PC Wiki", logo: { "@type": "ImageObject", url: `${siteUrl}/android-chrome-512x512.png` } } };
  const breadcrumbData = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: siteUrl }, { "@type": "ListItem", position: 2, name: sectionLabel, item: `${siteUrl}/${contentType}` }, { "@type": "ListItem", position: 3, name: item.metadata.title, item: `${siteUrl}${pathname}` }] };
  // FAQPage schema for the pages whose sections ARE questions — rich results + AI citation surface.
  const FAQ_DATA: Record<string, Array<[string, string]>> = {
    "faq/faq": [
      ["Is Bloodborne playable on PC in 2026?", "Yes — through the community bbport project and the shadPS4 emulator (now at 0.15.x), Bloodborne runs largely playable on PC with resolution upgrades, community performance patches and even experimental online features being tested. There is still no official Sony PC port."],
      ["Do I need to buy Bloodborne again to play the PC port?", "The legal route requires your own copy of the game — both the port and the emulator run on game files dumped from your own PS4/PS5 purchase or disc."],
      ["Why is my Bloodborne PC port missing content?", "Older builds break or omit content — the fix chain is: update to the latest bbport release, apply the matching shadPS4 version, then check the bonus-delivery steps. Nearly every missing-content case resolves there."],
    ],
    "guide/how-to-install-the-bloodborne-pc-port-bbport": [
      ["How do I install the Bloodborne PC port (bbport)?", "Get the latest bbport release, pair it with the matching shadPS4 emulator build, load your own legally-dumped game files, and follow the launcher's setup — the install guide walks the full chain and the usual failure points."],
      ["Does bbport include online play?", "Online features (co-op, invasions, matchmaking) are experimental and tested in newer shadPS4 builds — the online play page tracks what works and what's still missing."],
    ],
    "comparisons/bbport-vs-shadps4": [
      ["What's the difference between bbport and shadPS4?", "shadPS4 is the general PS4 emulator; bbport is a community project that packages shadPS4's Bloodborne work into user-friendly releases. bbport sits on top of shadPS4 — it's the packaging, not a competing emulator."],
    ],
  };
  const faqKey = `${contentType}/${slug.join("/")}`;
  const faqPairs = FAQ_DATA[faqKey];
  const faqData = faqPairs ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqPairs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) } : null;

  const relatedLabel = messages.shared.relatedGuides || "Related Guides";

  return <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><JsonLd data={articleData} /><JsonLd data={breadcrumbData} />{faqData && <JsonLd data={faqData} />}<div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_300px] [&>*]:min-w-0"><article className="min-w-0"><Breadcrumbs items={[{ label: messages.shared.home, href: localizeHref("/", locale) }, { label: sectionLabel, href: localizeHref(`/${contentType}`, locale) }, { label: item.metadata.title }]} /><h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">{item.metadata.title}</h1>{/* 文章标题下 Sticky 广告（课程 4.3），key 空不渲染 */}<DismissibleStickyBanner adKey={AD_STICKY} /><p className="mt-5 text-lg leading-8 text-muted-foreground">{item.metadata.summary ?? item.metadata.description}</p>{/* 正文前广告位：移动 300×250 / 桌面 728×90（课程 3.5 文章页） */}<AdBanner type="300x250" adKey={AD_INARTICLE} className="mt-6 md:hidden" /><AdBanner type="728x90" adKey={AD_FOOT} className="mt-6 hidden md:flex" /><MobileTOC headings={item.headings} label={tocLabel} /><div className="prose-invert mt-10 max-w-none"><item.MDXContent /></div>{/* 底部广告位 */}<AdBanner type="728x90" adKey={AD_FOOT} className="mt-10" /><ArticleCards locale={locale} contentType={contentType} currentSlug={slug.join("/")} relatedLabel={relatedLabel} /></article><aside className="space-y-6">{AD_SIDEBAR_600 && AD_SIDEBAR_300 && <div className="hidden xl:flex xl:flex-col xl:items-center xl:gap-6"><AdBannerFrame envKey={AD_SIDEBAR_600} w={160} h={600} /><AdBannerFrame envKey={AD_SIDEBAR_300} w={160} h={300} /></div>}<SidebarTOC headings={item.headings} label={tocLabel} currentPathname={pathname} /><WikiSidebar locale={locale} navGroups={navGroups} currentPath={pathname} /></aside></div></main>;
}

async function ArticleCards({ locale, contentType, currentSlug, relatedLabel }: { locale: string; contentType: string; currentSlug: string; relatedLabel: string }) {
  // 动态获取同分类其他文章（排除当前文章）
  const allItems = await getAllContent(contentType, locale as Locale);
  const related = allItems.filter((item) => item.slug !== currentSlug).slice(0, 4);

  if (related.length === 0) return null;

  return <div className="mt-12 space-y-8"><section><h3 className="text-xl font-bold text-foreground">{relatedLabel}</h3><div className="mt-4 grid gap-4 sm:grid-cols-2">{related.map((item) => <SmallCard key={item.slug} icon={<Swords className="h-5 w-5" />} title={item.metadata.title} description={item.metadata.description} href={localizeHref(`/${contentType}/${item.slug}`, locale)} />)}</div></section></div>;
}

function SmallCard({ title, description, href, icon }: { title: string; description: string; href: string; icon?: React.ReactNode }) { return <Link href={href} className="block rounded-2xl border border-border bg-card/70 p-5 transition hover:border-[hsl(var(--nav-theme-light))]">{icon && <div className="mb-3 text-[hsl(var(--nav-theme))]">{icon}</div>}<h4 className="font-bold text-foreground">{title}</h4><p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p></Link>; }
