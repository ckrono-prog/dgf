import { ChevronLeft, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

export default function SellerTermsPage() {
  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Seller Terms & Conditions</h1>
      </div>

      <div className="p-5 max-w-2xl mx-auto space-y-6">
        <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex gap-3">
          <ShieldCheck size={20} className="text-primary shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            These additional terms apply specifically to sellers on Marketplace, supplementing the General Terms & Conditions.
          </p>
        </div>

        <p className="text-xs text-muted-foreground">Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>

        {[
          {
            title: "1. Seller Eligibility & KYC",
            content: `To sell on Marketplace, you must: (a) be at least 18 years old; (b) complete our full Know Your Customer (KYC) verification including submission of a valid government-issued photo ID, proof of address, and bank account verification; (c) pass our manual compliance review. We reserve the right to decline any seller application without explanation. KYC approval is required before any "Buy Now" functionality is enabled on your listings.`
          },
          {
            title: "2. Listing Requirements",
            content: `All listings must be accurate, honest, and complete. Sellers must: provide clear, genuine photos of the actual item; accurately describe the condition (new, used, refurbished); clearly state any defects or limitations; set a fair and honest price; specify the correct category, currency, and location.`
          },
          {
            title: "3. Prohibited Listings",
            content: `Sellers may not list: counterfeit, replica, or infringing items; stolen goods; illegal or controlled substances; weapons, explosives, or dangerous materials; items that violate any applicable law; misleading or fraudulent descriptions. Violations may result in immediate account suspension and referral to law enforcement.`
          },
          {
            title: "4. Pricing & Currency",
            content: `Prices must be stated in the currency of your registered location. Prices must be final and inclusive of all applicable taxes and fees unless clearly stated otherwise. Price manipulation, artificial inflation, or bait-and-switch pricing is prohibited.`
          },
          {
            title: "5. Seller Responsibilities",
            content: `Sellers are solely responsible for: the accuracy of listings; the safety and legality of items sold; delivering items as described; handling returns and disputes in good faith; paying all applicable taxes on sales; complying with all import/export regulations.`
          },
          {
            title: "6. Transaction Completion",
            content: `Once a buyer initiates a purchase, sellers must complete the transaction in a timely manner. Repeated cancellations, non-delivery, or failure to respond to buyers may result in account suspension. Sellers must not solicit buyers to transact outside of the Platform.`
          },
          {
            title: "7. Returns & Refunds",
            content: `Sellers must honour their stated return policy. If a listing states "no returns," the seller must still accept returns for items significantly not as described. All return disputes will be reviewed by Marketplace's support team, whose decision is final.`
          },
          {
            title: "8. Fees & Commission",
            content: `Marketplace may charge a commission on completed sales. Current fee schedules are available in the Seller Help Centre. Fees are non-negotiable and automatically deducted from the transaction amount.`
          },
          {
            title: "9. Ratings & Reviews",
            content: `Buyers may leave reviews and ratings on completed transactions. Sellers must not attempt to manipulate, incentivise, or remove legitimate reviews. Responding to reviews is permitted and encouraged. False or retaliatory reviews by sellers are prohibited.`
          },
          {
            title: "10. Account Suspension & Termination",
            content: `Marketplace may suspend or permanently terminate any seller account that: violates these Terms; receives excessive negative reviews; is involved in fraudulent activity; fails to maintain required KYC documentation; or operates in a manner detrimental to other users or the Platform.`
          },
        ].map((section, i) => (
          <section key={i}>
            <h2 className="text-base font-bold mb-2">{section.title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{section.content}</p>
          </section>
        ))}

        <div className="mt-6 p-4 bg-muted/50 rounded-2xl text-sm text-muted-foreground">
          <p className="font-semibold mb-2">Related Documents</p>
          <div className="flex flex-col gap-2">
            <Link href="/terms" className="text-primary hover:underline">→ General Terms & Conditions</Link>
            <Link href="/buyer-terms" className="text-primary hover:underline">→ Buyer Terms & Conditions</Link>
            <Link href="/policies" className="text-primary hover:underline">→ Privacy Policy</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
