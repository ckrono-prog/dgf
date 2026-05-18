import { ChevronLeft, ShoppingCart } from "lucide-react";
import { Link } from "wouter";

export default function BuyerTermsPage() {
  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Buyer Terms & Conditions</h1>
      </div>

      <div className="p-5 max-w-2xl mx-auto space-y-6">
        <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-2xl flex gap-3">
          <ShoppingCart size={20} className="text-blue-600 shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            These additional terms apply specifically to buyers on Marketplace, supplementing the General Terms & Conditions.
          </p>
        </div>

        <p className="text-xs text-muted-foreground">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

        {[
          {
            title: "1. Buyer Eligibility",
            content: `To purchase on Marketplace, you must be at least 18 years old (or the age of majority in your jurisdiction) and have legal capacity to enter into contracts. By making a purchase, you confirm you meet these requirements.`
          },
          {
            title: "2. Making a Purchase",
            content: `By clicking "Buy Now" or initiating a transaction, you agree to purchase the listed item at the stated price. You enter into a direct contract with the seller — Marketplace is not a party to this contract. Always review the listing carefully including description, photos, condition, and seller terms before purchasing.`
          },
          {
            title: "3. Payment",
            content: `All payments must be made through the Platform's authorised payment channels. Do not make payments outside the Platform. Marketplace is not responsible for any losses arising from off-platform transactions. Prices are shown in the currency specified by the seller.`
          },
          {
            title: "4. Buyer Protections",
            content: `Marketplace offers buyer protection for items that are significantly not as described or not received. To file a claim: (a) contact the seller first and attempt to resolve the issue; (b) if unresolved within 48 hours, open a dispute with Marketplace Support; (c) claims must be filed within 30 days of the expected delivery date.`
          },
          {
            title: "5. Returns & Refunds",
            content: `Return policies vary by seller and are stated in each listing. When a seller offers returns, you may return an item within the stated period. Items not as described are eligible for return regardless of the seller's stated policy. Refunds are processed within 5–10 business days after return confirmation.`
          },
          {
            title: "6. Prohibited Purchases",
            content: `You must not attempt to purchase: prohibited or illegal items; items listed in violation of these Terms; or use the Platform for money laundering or fraudulent purposes. Violations will result in account termination and may be reported to authorities.`
          },
          {
            title: "7. Communication with Sellers",
            content: `Use the in-Platform messaging system to communicate with sellers. Do not share personal contact information (phone numbers, personal emails, social media) in messages. Marketplace monitors messages to prevent fraud and maintain a safe community.`
          },
          {
            title: "8. Reviews & Ratings",
            content: `After a transaction, you may leave a rating and review for the seller. Reviews must be honest, based on your genuine experience, and not contain personal attacks. False reviews are prohibited. Sellers may respond to your reviews. You may not delete a review once posted.`
          },
          {
            title: "9. Disputes",
            content: `Marketplace will attempt to mediate disputes between buyers and sellers fairly. Our decision on disputes is final. We reserve the right to withhold funds pending dispute resolution. Filing false disputes is a violation of these Terms.`
          },
          {
            title: "10. Limitation of Liability",
            content: `Marketplace does not guarantee the quality, safety, authenticity, or legal compliance of any item listed. We are not responsible for losses arising from transactions between buyers and sellers. Your statutory consumer rights are not affected by these Terms.`
          },
        ].map((section, i) => (
          <section key={i}>
            <h2 className="text-base font-bold mb-2">{section.title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{section.content}</p>
          </section>
        ))}

        <div className="mt-6 p-4 bg-muted/50 rounded-2xl text-sm">
          <p className="font-semibold mb-2">Related Documents</p>
          <div className="flex flex-col gap-2">
            <Link href="/terms" className="text-primary hover:underline">→ General Terms & Conditions</Link>
            <Link href="/seller-terms" className="text-primary hover:underline">→ Seller Terms & Conditions</Link>
            <Link href="/policies" className="text-primary hover:underline">→ Privacy Policy</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
