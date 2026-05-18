import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import ProductCard from "@/components/ProductCard";
import { Heart, ChevronLeft } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function SavedItemsPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [saved, setSaved] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLocation("/auth"); return; }
    supabase
      .from('saved_items')
      .select('products(*, product_images(*), profiles(*))')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setSaved(data.map((s: any) => s.products).filter(Boolean));
        setLoading(false);
      });
  }, [user]);

  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold flex-1">Saved Items</h1>
        {!loading && <span className="text-sm text-muted-foreground">{saved.length} items</span>}
      </div>

      <div className="p-4">
        {loading ? (
          <div className="grid grid-cols-2 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="bg-card rounded-2xl border border-border aspect-[3/4] animate-pulse" />)}
          </div>
        ) : saved.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground flex flex-col items-center">
            <Heart size={56} className="mb-4 opacity-10" />
            <p className="font-medium text-base">No saved items yet</p>
            <p className="text-sm mt-1 mb-6">Tap the heart on any listing to save it</p>
            <Button className="rounded-full" onClick={() => setLocation("/")}>Browse Listings</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {saved.map(p => p && <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
