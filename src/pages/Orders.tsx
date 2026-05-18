import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { ChevronLeft, ShoppingCart, Package } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";

type Tab = "Purchases" | "Sales";

export default function OrdersPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<Tab>("Purchases");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLocation("/auth"); return; }
    loadItems(tab);
  }, [user, tab]);

  const loadItems = async (t: Tab) => {
    setLoading(true);
    if (t === "Sales") {
      const { data } = await supabase
        .from('products')
        .select('*, product_images(*)')
        .eq('seller_id', user!.id)
        .eq('status', 'sold')
        .order('created_at', { ascending: false });
      setItems(data || []);
    } else {
      const { data } = await supabase
        .from('chats')
        .select('*, product:products(*, product_images(*)), seller:profiles!seller_id(*)')
        .eq('buyer_id', user!.id)
        .order('last_message_at', { ascending: false })
        .limit(30);
      setItems(data || []);
    }
    setLoading(false);
  };

  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold flex-1">Orders</h1>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {(["Purchases", "Sales"] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors ${tab === t ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="p-4">
        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <div key={i} className="h-20 bg-muted rounded-2xl animate-pulse" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground flex flex-col items-center">
            {tab === "Purchases" ? <ShoppingCart size={56} className="mb-4 opacity-10" /> : <Package size={56} className="mb-4 opacity-10" />}
            <p className="font-medium text-base">No {tab.toLowerCase()} yet</p>
            <p className="text-sm mt-1 mb-6">{tab === "Purchases" ? "Items you purchase will appear here" : "Items you sell will appear here"}</p>
            <Button className="rounded-full" onClick={() => setLocation(tab === "Sales" ? "/post" : "/")}>
              {tab === "Sales" ? "Post a Listing" : "Start Shopping"}
            </Button>
          </div>
        ) : tab === "Purchases" ? (
          <div className="space-y-3">
            {items.map((chat: any) => {
              if (!chat.product) return null;
              const img = chat.product?.product_images?.[0]?.url;
              return (
                <Link key={chat.id} href={`/chats/${chat.id}`}
                  className="flex items-center gap-3 p-3 bg-card border border-border rounded-2xl hover:bg-muted/30 transition-colors">
                  <div className="w-14 h-14 rounded-xl bg-muted overflow-hidden shrink-0">
                    {img ? <img src={img} className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    : <div className="w-full h-full flex items-center justify-center"><ShoppingCart size={18} className="text-muted-foreground" /></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{chat.product.title}</p>
                    <p className="text-xs text-primary font-bold">{chat.product.currency} {Number(chat.product.price).toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Seller: @{chat.seller?.username}</p>
                  </div>
                  <span className="text-xs text-muted-foreground px-2 py-1 bg-muted rounded-full">In Chat</span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((product: any) => {
              const img = product.product_images?.[0]?.url;
              return (
                <Link key={product.id} href={`/product/${product.id}`}
                  className="flex items-center gap-3 p-3 bg-card border border-border rounded-2xl hover:bg-muted/30 transition-colors">
                  <div className="w-14 h-14 rounded-xl bg-muted overflow-hidden shrink-0">
                    {img ? <img src={img} className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    : <div className="w-full h-full flex items-center justify-center"><Package size={18} className="text-muted-foreground" /></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{product.title}</p>
                    <p className="text-xs text-primary font-bold">{product.currency} {Number(product.price).toLocaleString()}</p>
                  </div>
                  <span className="text-xs font-semibold px-2 py-1 bg-green-100 text-green-700 rounded-full">Sold</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
