import { ChevronLeft, ShoppingBag, Shield, Globe, Users, Zap, Heart } from "lucide-react";
import { Link } from "wouter";

export default function AboutPage() {
  const values = [
    { icon: Shield, title: "Trust & Safety", desc: "Every seller is KYC-verified by our compliance team. We work hard to keep the marketplace safe." },
    { icon: Globe, title: "Global Reach", desc: "Buy and sell in 150+ currencies across every country. We connect buyers and sellers worldwide." },
    { icon: Users, title: "Community First", desc: "Built around a strong community of buyers and sellers who treat each other with respect." },
    { icon: Zap, title: "Fast & Simple", desc: "List in minutes, sell in days. Our streamlined experience gets out of your way." },
    { icon: Heart, title: "Sustainable Commerce", desc: "Giving pre-loved items a second life reduces waste and puts money back in your pocket." },
  ];

  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">About Marketplace</h1>
      </div>

      {/* Hero */}
      <div className="bg-primary text-primary-foreground px-6 py-12 text-center">
        <div className="w-16 h-16 bg-primary-foreground/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ShoppingBag size={32} />
        </div>
        <h2 className="text-2xl font-bold mb-3">Buy & Sell with Confidence</h2>
        <p className="text-primary-foreground/80 text-sm leading-relaxed max-w-sm mx-auto">
          Marketplace is a trusted peer-to-peer commerce platform connecting millions of buyers and sellers around the world.
        </p>
      </div>

      <div className="p-5 space-y-8 max-w-2xl mx-auto">
        {/* Mission */}
        <section>
          <h2 className="text-xl font-bold mb-3">Our Mission</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            We believe commerce should be accessible to everyone. Whether you're clearing out your wardrobe, starting a small business, or hunting for a rare collectible — Marketplace provides the tools, security, and community to make it happen.
          </p>
          <p className="text-sm text-muted-foreground leading-relaxed mt-3">
            Founded with the vision of creating a global, trustworthy marketplace, we've built our platform on three pillars: <strong>transparency</strong>, <strong>security</strong>, and <strong>community</strong>.
          </p>
        </section>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: "10M+", label: "Active Users" },
            { value: "150+", label: "Countries" },
            { value: "50M+", label: "Items Sold" },
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-4 text-center">
              <p className="text-2xl font-bold text-primary">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Values */}
        <section>
          <h2 className="text-xl font-bold mb-4">What We Stand For</h2>
          <div className="space-y-3">
            {values.map((v, i) => (
              <div key={i} className="flex gap-4 p-4 bg-card border border-border rounded-2xl">
                <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                  <v.icon size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{v.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* KYC / Trust */}
        <section className="bg-muted/50 rounded-2xl p-5">
          <h2 className="text-base font-bold mb-2">Verified Seller Programme</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            All sellers on Marketplace undergo a rigorous KYC (Know Your Customer) verification process — including government ID checks and manual review by our compliance team. Only verified sellers can complete sales, ensuring buyers always deal with legitimate, accountable sellers.
          </p>
        </section>

        {/* Links */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/contact" className="p-4 bg-card border border-border rounded-2xl text-sm font-medium text-center hover:bg-muted/30 transition-colors">Contact Us</Link>
          <Link href="/terms" className="p-4 bg-card border border-border rounded-2xl text-sm font-medium text-center hover:bg-muted/30 transition-colors">Terms & Policies</Link>
        </div>
      </div>
    </div>
  );
}
