import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { supabase } from "@/lib/supabase";
import ProductCard from "@/components/ProductCard";
import { Store, ChevronLeft, Star, MapPin } from "lucide-react";

export default function SellerShopPage() {
  const [, params] = useRoute("/shop/:id");
  const [profile, setProfile] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    if (!params?.id) return;
    supabase.from('profiles').select('*').eq('id', params.id).single().then(({ data }) => setProfile(data));
    supabase.from('products').select('*, product_images(*)').eq('seller_id', params.id).eq('status', 'active').order('created_at', { ascending: false }).then(({ data }) => setProducts(data || []));
  }, [params?.id]);

  if (!profile) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="pb-24 bg-muted/20 min-h-screen">
      {/* Header */}
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <div className="w-9 h-9 rounded-full bg-muted overflow-hidden shrink-0">
          {profile.avatar_url
            ? <img src={profile.avatar_url} className="w-full h-full object-cover"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            : <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary text-sm font-bold">{profile.username?.[0]?.toUpperCase()}</div>
          }
        </div>
        <h1 className="text-lg font-bold truncate flex-1">{profile.username}'s Shop</h1>
      </div>

      {/* Seller Info Banner */}
      <div className="bg-card border-b border-border p-4">
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-muted overflow-hidden border-2 border-primary/20">
            {profile.avatar_url
              ? <img src={profile.avatar_url} className="w-full h-full object-cover" />
              : <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-primary">{profile.username?.[0]?.toUpperCase()}</div>
            }
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-1.5">
              <h2 className="font-bold">{profile.full_name || profile.username}</h2>
              {profile.is_verified && (
                <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-primary-foreground text-[8px] font-bold">✓</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
              <div className="flex items-center gap-1">
                <Star size={11} className="fill-yellow-400 text-yellow-400" />
                <span>{(profile.rating || 0).toFixed(1)} ({profile.reviews_count || 0})</span>
              </div>
              {(profile.location || profile.country) && (
                <div className="flex items-center gap-1">
                  <MapPin size={11} />
                  <span>{[profile.location, profile.country].filter(Boolean).join(', ')}</span>
                </div>
              )}
            </div>
          </div>
        </div>
        {profile.bio && <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{profile.bio}</p>}
      </div>

      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-base font-bold">All Listings</h2>
          <span className="text-xs text-muted-foreground">{products.length} active</span>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Store size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-medium">No active listings</p>
            <p className="text-sm mt-1">Check back later</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
