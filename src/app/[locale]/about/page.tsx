import { legalMetadata } from "@/lib/legal-metadata";
const pageMetadata = {"title": "About", "description": "Learn about this independent fan wiki, its purpose and editorial approach."};
import { LegalPage } from "@/components/legal-page";

export default function AboutPage() {
  return (
    <LegalPage title="About">
      <p>Bloodborne PC Wiki is an independent fan-built wiki covering the bbport — the unofficial native Windows port of FromSoftware's gothic masterpiece — with install guides, performance tuning, online play coverage and the shadPS4 comparison, written from play and updated as the port evolves.</p>
      <p>From the first download to the final boss, this wiki follows the Bloodborne PC port from its October 2026 release so every hunter's first session hunts clean.</p>
    </LegalPage>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return { ...pageMetadata, ...legalMetadata("/about", locale) };
}
