import { legalMetadata } from "@/lib/legal-metadata";
const pageMetadata = {"title": "Privacy Policy", "description": "Read how this fan wiki handles visitor information and external services."};
import { LegalPage } from "@/components/legal-page";

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>This fan wiki provides informational guides about the Bloodborne PC port. We do not request account credentials, passwords, or private payment information, and we host no game files or port builds.</p>
      <p>Basic analytics, advertising, and hosting providers may process standard technical information such as device type, browser, approximate region, and visited pages.</p>
      <p>External links may lead to YouTube, Reddit, or community tools. Those services are governed by their own privacy policies.</p>
    </LegalPage>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return { ...pageMetadata, ...legalMetadata("/privacy-policy", locale) };
}
