import { ChevronLeft, Lock } from "lucide-react";
import { Link } from "wouter";

export default function PoliciesPage() {
  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Privacy & Policies</h1>
      </div>

      <div className="p-5 max-w-2xl mx-auto space-y-6">
        <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex gap-3">
          <Lock size={20} className="text-primary shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground">Your privacy matters to us. This policy explains how we collect, use, and protect your data.</p>
        </div>

        <p className="text-xs text-muted-foreground">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

        {[
          {
            title: "1. Information We Collect",
            content: `We collect information you provide directly: name, email, username, profile photo, location, and payment details. We also collect usage data including pages visited, items viewed, search queries, and device/browser information. For sellers, we collect additional KYC documentation including government-issued ID and bank details.`
          },
          {
            title: "2. How We Use Your Information",
            content: `We use your data to: operate and improve the Platform; process transactions; send transactional emails and notifications; personalise your experience; detect and prevent fraud; comply with legal obligations; and communicate service updates.`
          },
          {
            title: "3. Data Sharing",
            content: `We do not sell your personal data. We share data with: payment processors to complete transactions; identity verification services for KYC; cloud infrastructure providers; and legal authorities when required by law. Sellers see buyer shipping details only for completing an order.`
          },
          {
            title: "4. Cookies & Tracking",
            content: `We use cookies and similar technologies for authentication, preferences, and analytics. Essential cookies cannot be disabled. You can manage analytics cookies through your browser settings. We use analytics services such as internal logging to understand Platform usage.`
          },
          {
            title: "5. Data Retention",
            content: `We retain account data for as long as your account is active. After account deletion, we retain anonymised transaction records for 7 years for legal compliance. KYC records are retained for 5 years per regulatory requirements. You can request data export at any time.`
          },
          {
            title: "6. Your Rights",
            content: `Depending on your location, you may have the right to: access a copy of your personal data; correct inaccurate data; delete your account and associated data; restrict or object to processing; and data portability. To exercise these rights, contact us at privacy@marketplace.com.`
          },
          {
            title: "7. Security",
            content: `We use industry-standard encryption (TLS) for data in transit and AES-256 encryption for sensitive data at rest. We implement strict access controls, regular security audits, and employee training on data handling. However, no method of transmission over the internet is 100% secure.`
          },
          {
            title: "8. Children's Privacy",
            content: `The Platform is not directed at individuals under 18. We do not knowingly collect personal data from minors. If we become aware that a minor has provided personal data, we will promptly delete it. If you believe a minor has registered, please contact us immediately.`
          },
          {
            title: "9. International Transfers",
            content: `Your data may be stored and processed in countries outside your own. When transferring data internationally, we apply appropriate safeguards including Standard Contractual Clauses (for EU data) and similar mechanisms.`
          },
          {
            title: "10. Contact for Privacy Matters",
            content: `For privacy-related requests or concerns, email privacy@marketplace.com. For general enquiries, use our Contact Us page. We respond to all verified requests within 30 days.`
          },
        ].map((section, i) => (
          <section key={i}>
            <h2 className="text-base font-bold mb-2">{section.title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{section.content}</p>
          </section>
        ))}

        <div className="grid grid-cols-2 gap-3 mt-6">
          {[
            { label: "Seller Terms", href: "/seller-terms" },
            { label: "Buyer Terms", href: "/buyer-terms" },
            { label: "General T&C", href: "/terms" },
            { label: "About Us", href: "/about" },
          ].map(link => (
            <Link key={link.href} href={link.href}
              className="p-3 bg-muted/50 rounded-xl text-sm text-primary font-medium text-center hover:bg-muted transition-colors">
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
