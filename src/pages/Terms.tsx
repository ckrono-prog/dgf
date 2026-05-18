import { ChevronLeft } from "lucide-react";
import { Link } from "wouter";

export default function TermsPage() {
  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Terms & Conditions</h1>
      </div>

      <div className="p-5 space-y-6 max-w-2xl mx-auto prose-sm text-foreground">
        <p className="text-xs text-muted-foreground">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

        <section>
          <h2 className="text-lg font-bold mb-2">1. Acceptance of Terms</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            By accessing or using Marketplace ("the Platform"), you agree to be bound by these Terms and Conditions ("Terms"). If you do not agree to all Terms, you must not access or use the Platform. These Terms constitute a legally binding agreement between you and Marketplace.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">2. Eligibility</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            You must be at least 18 years of age to use this Platform. By using the Platform, you represent and warrant that you meet this age requirement and that you have the legal capacity to enter into these Terms.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">3. Account Registration</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            You must create an account to use certain features of the Platform. You agree to provide accurate, current, and complete information during registration and to update such information as necessary. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">4. KYC Verification & Seller Approval</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sellers must complete a full Know Your Customer (KYC) verification process, which includes identity verification (government-issued ID), address verification, and manual review by our compliance team. Verification may take 3–10 business days. Until approved, sellers cannot complete transactions on the Platform. We reserve the right to reject any KYC application at our sole discretion.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">5. Prohibited Items & Activities</h2>
          <div className="text-sm leading-relaxed text-muted-foreground space-y-1">
            <p>The following are strictly prohibited on the Platform:</p>
            <ul className="list-disc list-inside ml-3 space-y-1">
              <li>Illegal goods, controlled substances, or counterfeit items</li>
              <li>Weapons, firearms, or dangerous materials</li>
              <li>Adult or obscene content</li>
              <li>Misleading, fraudulent, or deceptive listings</li>
              <li>Items that infringe intellectual property rights</li>
              <li>Spam, phishing, or harassment of other users</li>
              <li>Circumventing the Platform's payment system</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">6. Transaction Rules</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            All transactions must be conducted through the Platform. We do not guarantee the quality, safety, or legality of items listed. Buyers and sellers interact directly. Marketplace acts solely as a venue and is not a party to any transaction between buyers and sellers.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">7. Fees & Payments</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Listing on Marketplace is free. We may charge a commission fee on completed sales. Fees are subject to change with 30 days' notice. All fees are non-refundable unless required by applicable law.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">8. Intellectual Property</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            The Platform, its content, features, and functionality are owned by Marketplace and are protected by copyright, trademark, and other intellectual property laws. You retain ownership of content you post, but grant Marketplace a worldwide, royalty-free licence to use, display, and distribute that content.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">9. Dispute Resolution</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Any dispute arising under these Terms shall be resolved through binding arbitration in accordance with applicable arbitration rules. You waive any right to a jury trial or class action. Nothing in these Terms limits your statutory consumer rights.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">10. Limitation of Liability</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            To the fullest extent permitted by law, Marketplace shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, or any loss of data, use, goodwill, or other intangible losses, resulting from your use of the Platform.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">11. Modifications</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Marketplace reserves the right to modify these Terms at any time. Changes take effect upon posting. Continued use of the Platform after changes constitutes acceptance of the revised Terms.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold mb-2">12. Termination</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            We may suspend or terminate your account at any time for violation of these Terms or for any other reason at our sole discretion. You may delete your account at any time from your Profile settings.
          </p>
        </section>

        <div className="mt-8 p-4 bg-muted/50 rounded-2xl text-sm text-muted-foreground">
          <p className="font-semibold mb-1">Related Policies</p>
          <div className="flex flex-col gap-2 mt-2">
            <Link href="/seller-terms" className="text-primary hover:underline">→ Seller Terms & Conditions</Link>
            <Link href="/buyer-terms" className="text-primary hover:underline">→ Buyer Terms & Conditions</Link>
            <Link href="/policies" className="text-primary hover:underline">→ Privacy Policy</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
