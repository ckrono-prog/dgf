import { useState, useEffect } from "react";
import { SearchIcon, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";
import ProductCard from "@/components/ProductCard";

const CATEGORIES = ["Women", "Men", "Electronics", "Home", "Beauty", "Sports", "Books", "Toys"];

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (selectedCategory) {
      searchByCategory(selectedCategory);
    }
  }, [selectedCategory]);

  const searchByCategory = async (cat: string) => {
    setLoading(true);
    setSearched(true);
    const { data } = await supabase
      .from('products')
      .select('*, profiles(*), product_images(*)')
      .eq('category', cat)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(40);
    if (data) setResults(data);
    setLoading(false);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() && !selectedCategory) return;
    setLoading(true);
    setSearched(true);

    let q = supabase
      .from('products')
      .select('*, profiles(*), product_images(*)')
      .eq('status', 'active');

    if (query.trim()) q = q.ilike('title', `%${query}%`);
    if (selectedCategory) q = q.eq('category', selectedCategory);

    const { data } = await q.order('created_at', { ascending: false }).limit(40);
    if (data) setResults(data);
    setLoading(false);
  };

  const clearFilters = () => {
    setSelectedCategory(null);
    setQuery("");
    setResults([]);
    setSearched(false);
  };

  return (
    <div className="pb-24 min-h-screen bg-background">
      {/* Search Bar */}
      <div className="p-4 bg-background sticky top-0 z-10 border-b border-border shadow-sm">
        <form onSubmit={handleSearch} className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search for items..."
            className="w-full h-12 pl-12 pr-10 rounded-full bg-muted border-none"
            autoFocus
          />
          {(query || selectedCategory) && (
            <button type="button" onClick={clearFilters}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X size={18} />
            </button>
          )}
        </form>

        {/* Category Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 pt-3 scrollbar-hide">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(prev => prev === cat ? null : cat);
              }}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex-shrink-0 ${
                selectedCategory === cat
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {loading ? (
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-card rounded-2xl border border-border aspect-[3/4] animate-pulse" />
            ))}
          </div>
        ) : searched && results.length > 0 ? (
          <>
            <p className="text-xs text-muted-foreground mb-3">{results.length} results
              {selectedCategory ? ` in ${selectedCategory}` : ''}
              {query ? ` for "${query}"` : ''}
            </p>
            <div className="grid grid-cols-2 gap-4">
              {results.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </>
        ) : searched ? (
          <div className="text-center text-muted-foreground py-12">
            <SearchIcon size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-medium">No results found</p>
            <p className="text-sm mt-1">Try a different keyword or category</p>
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-12">
            <SearchIcon size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-medium">Search or tap a category above</p>
            <p className="text-sm mt-1">Find exactly what you're looking for</p>
          </div>
        )}
      </div>
    </div>
  );
}
