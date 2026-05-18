import { useEffect, useState } from "react";
import { Search, LogIn, ShoppingBag } from "lucide-react";
import { Link, useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";

const CATEGORIES = ["All", "Women", "Men", "Home", "Beauty", "Electronics", "Sports", "Books", "Toys"];

export default function HomePage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    loadProducts(activeCategory);
  }, [activeCategory]);

  async function loadProducts(category: string) {
    setLoading(true);
    let query = supabase
      .from('products')
      .select(`*, profiles(*), product_images(*)`)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(40);

    if (category !== "All") {
      query = query.eq('category', category);
    }

    const { data } = await query;
    if (data) setProducts(data);
    setLoading(false);
  }

  return (
    <div className="pb-20 min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-4 pt-10 rounded-b-3xl shadow-md">
        <div className="flex justify-between items-center mb-5">
          <div className="flex items-center gap-2">
            <ShoppingBag size={22} />
            <h1 className="text-2xl font-bold tracking-tight">Marketplace</h1>
          </div>
          {!user && (
            <Button size="sm" variant="secondary"
              className="rounded-full bg-primary-foreground/20 border border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/30"
              onClick={() => setLocation("/auth")}>
              <LogIn size={14} className="mr-1" /> Sign In
            </Button>
          )}
        </div>

        {/* Search Bar */}
        <Link href="/search" className="flex items-center gap-2 bg-background/20 backdrop-blur-md px-4 py-3 rounded-xl border border-primary-foreground/20 text-primary-foreground mb-2">
          <Search size={20} className="opacity-70" />
          <span className="opacity-90 text-sm">What are you looking for?</span>
        </Link>
      </div>

      {/* Categories */}
      <div className="mt-4 px-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all flex-shrink-0 ${
                activeCategory === cat
                  ? 'bg-primary text-primary-foreground shadow-sm scale-105'
                  : 'bg-card border border-border text-foreground hover:bg-muted'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Guest Banner */}
      {!user && (
        <div className="mx-4 mt-4 p-4 bg-primary/5 border border-primary/20 rounded-2xl flex items-center justify-between">
          <div>
            <p className="font-semibold text-sm">Browsing as Guest</p>
            <p className="text-xs text-muted-foreground">Sign in to buy, sell & message</p>
          </div>
          <Button size="sm" className="rounded-full" onClick={() => setLocation("/auth")}>Sign In</Button>
        </div>
      )}

      {/* Products Grid */}
      <div className="mt-6 px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">
            {activeCategory === "All" ? "Featured for You" : activeCategory}
          </h2>
          {!loading && <span className="text-xs text-muted-foreground">{products.length} items</span>}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-card rounded-2xl border border-border aspect-[3/4] animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground flex flex-col items-center">
            <ShoppingBag size={56} className="mb-4 opacity-10" />
            <p className="font-medium">No listings in {activeCategory} yet</p>
            {user && (
              <Button className="mt-4 rounded-full" onClick={() => setLocation("/post")}>
                Post the first one
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
