import type { MetadataRoute } from "next";
import { getAllContent, getAllContentPaths, CONTENT_TYPES } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bbport.wiki";

  // Static paths that always exist
  const staticPaths = ["/", "/guide", "/features", "/comparisons"];

  // Dynamic paths: scan actual MDX content files.
  // Only list content types the [...slug] route accepts: an article in an unregistered directory is a 404.
  const routable = new Set<string>(CONTENT_TYPES);
  const contentPaths = (await getAllContentPaths("en")).filter((item) => routable.has(item.contentType));
  const dynamicPaths = contentPaths.map((item) => `/${[item.contentType, ...item.slug].join("/")}`);

  const paths = [...staticPaths, ...dynamicPaths];

  // lastmod：文章取各自 metadata 的 lastModified（其次 date）；首页和栏目页取其下最新一篇的日期。
  // 原先全站写死同一个日期，谷歌会忽略。日期经 getAllContent 读取（构建期清单 + MDX metadata），不依赖文件系统。
  const lastModByPath = new Map<string, string>();
  const newestByType = new Map<string, string>();
  const newer = (a: string | undefined, b: string): string => (!a || b > a ? b : a);
  for (const contentType of CONTENT_TYPES) {
    for (const item of await getAllContent(contentType, "en")) {
      const date = item.metadata.lastModified ?? item.metadata.date;
      if (!date) continue;
      lastModByPath.set(`/${contentType}/${item.slug}`, date);
      newestByType.set(contentType, newer(newestByType.get(contentType), date));
    }
  }
  const lastModifiedFor = (path: string): string | undefined => {
    if (path === "/") {
      const dates = [...newestByType.values()];
      return dates.length ? dates.reduce((a, b) => newer(a, b)) : undefined;
    }
    return lastModByPath.get(path) ?? newestByType.get(path.slice(1));
  };

  // en-only sitemap: other locales are nav-only skeletons (thin-content guard)
  return paths.map((path) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    lastModified: lastModifiedFor(path),
    changeFrequency: path === "/" ? ("daily" as const) : ("weekly" as const),
    priority: path === "/" ? 1 : CONTENT_TYPES.includes(path.slice(1)) ? 0.8 : 0.6,
  }));
}
