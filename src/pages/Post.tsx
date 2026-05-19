import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ImagePlus, X, LogIn, Search } from "lucide-react";
import { WORLD_CURRENCIES, PRODUCT_CATEGORIES, getCurrencyForCountry } from "@/lib/currencies";

export default function PostPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [itemLocation, setItemLocation] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [currencySearch, setCurrencySearch] = useState("");

  // Auto-detect currency from seller's country
  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('country, currency').eq('id', user.id).single()
      .then(({ data, error }) => {
        if (error) {
          console.warn('Profile fetch error:', error);
          return;
        }
        if (data?.currency) {
          setCurrency(data.currency);
        } else if (data?.country) {
          const detected = getCurrencyForCountry(data.country);
          setCurrency(detected);
        }
      })
      .catch(err => console.warn('Profile fetch error:', err));
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-background">
        <LogIn size={56} className="text-primary mb-4 opacity-50" />
        <h2 className="text-xl font-bold mb-2">Sign in to post</h2>
        <p className="text-muted-foreground text-sm mb-6 text-center">Create an account to sell your items on Marketplace</p>
        <Button className="rounded-full px-8" onClick={() => setLocation("/auth")}>Sign In / Sign Up</Button>
      </div>
    );
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).slice(0, 5 - images.length);
      const newPreviews = newFiles.map(f => URL.createObjectURL(f));
      setImages(prev => [...prev, ...newFiles].slice(0, 5));
      setPreviews(prev => [...prev, ...newPreviews].slice(0, 5));
    }
  };

  const removeImage = (i: number) => {
    setImages(prev => prev.filter((_, idx) => idx !== i));
    setPreviews(prev => prev.filter((_, idx) => idx !== i));
  };

  // Compress image to reduce file size (target: 200-300KB)
  const compressImage = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          
          // Resize if larger than 1200px
          const maxDim = 1200;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }
          
          ctx.drawImage(img, 0, 0, width, height);
          
          // Compress to JPEG with quality 0.75 for balance
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Canvas compression failed'));
                return;
              }
              console.log(`📦 Compressed ${file.name}: ${(file.size / 1024).toFixed(0)}KB → ${(blob.size / 1024).toFixed(0)}KB`);
              resolve(blob);
            },
            'image/jpeg',
            0.75
          );
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !category) {
      toast({ description: "Please fill in title, price, and category", variant: "destructive" });
      return;
    }
    setLoading(true);

    try {
      if (!images.length) {
        toast({ description: "Please add at least one photo", variant: "destructive" });
        setLoading(false);
        return;
      }

      const { data: product, error } = await supabase.from('products').insert({
        seller_id: user.id,
        title: title.trim(),
        price: parseFloat(price),
        currency,
        category,
        description: description.trim(),
        location: itemLocation.trim() || null,
        status: "active"
      }).select().single();

      if (error) throw error;

      let uploadedCount = 0;
      let uploadErrors: string[] = [];
      
      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        try {
          console.log(`📸 Processing image ${i}:`, file.name, `(${(file.size / 1024).toFixed(0)}KB)`);
          
          // Compress image first
          let compressedBlob: Blob;
          try {
            compressedBlob = await compressImage(file);
          } catch (compressErr) {
            console.warn('⚠️ Compression failed, using original file:', compressErr);
            compressedBlob = file;
          }
          
          // Create file from compressed blob
          const fileExt = file.name.split('.').pop() || 'jpg';
          const fileName = `${user.id}/${product.id}-${i}-${Date.now()}.${fileExt}`;
          const compressedFile = new File([compressedBlob], file.name, { type: 'image/jpeg' });
          
          console.log(`⬆️ Uploading to storage as:`, fileName);
          
          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(fileName, compressedFile, { contentType: 'image/jpeg' });

          if (uploadError) {
            console.error('⚠️ Storage upload error for image', i, uploadError);
            uploadErrors.push(`Image ${i}: ${uploadError.message}`);
            
            // Try base64 fallback
            try {
              const base64 = await fileToBase64(file);
              console.log(`Using base64 fallback for image ${i}, length:`, base64.length);
              const { error: insertError, data: insertData } = await supabase.from('product_images').insert({ 
                product_id: product.id, 
                url: base64, 
                order: i 
              }).select();
              if (insertError) {
                console.error('❌ Base64 insert error for image', i, insertError);
                uploadErrors.push(`Image ${i} base64: ${insertError.message}`);
              } else {
                console.log('✅ Base64 image inserted successfully:', insertData);
                uploadedCount++;
              }
            } catch (base64Err: any) {
              console.error('❌ Base64 conversion failed:', base64Err);
              uploadErrors.push(`Image ${i} base64 failed: ${base64Err.message}`);
            }
          } else {
            console.log('✅ Storage upload successful for image', i, `(${(compressedBlob.size / 1024).toFixed(0)}KB)`);
            const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(fileName);
            console.log(`🖼️ Image URL for image ${i}:`, publicUrl);
            
            const { error: insertError, data: insertData } = await supabase.from('product_images').insert({ 
              product_id: product.id, 
              url: publicUrl, 
              order: i 
            }).select();
            if (insertError) {
              console.error('❌ Database insert error for image', i, insertError);
              uploadErrors.push(`Image ${i} DB insert: ${insertError.message}`);
            } else {
              console.log('✅ Image inserted successfully:', insertData);
              uploadedCount++;
            }
          }
        } catch (imgErr: any) {
          console.error('❌ Image upload exception for image', i, imgErr);
          uploadErrors.push(`Image ${i} exception: ${imgErr.message}`);
        }
      }

      console.log(`📊 Total images uploaded: ${uploadedCount}/${images.length}`);
      
      if (uploadedCount === 0) {
        const errorSummary = uploadErrors.slice(0, 3).join('\n');
        console.error('All errors:', uploadErrors);
        toast({ 
          description: `Failed to upload images:\n${errorSummary}`, 
          variant: "destructive" 
        });
      } else if (uploadedCount < images.length) {
        toast({ 
          description: `⚠️ Uploaded ${uploadedCount}/${images.length} images`, 
          variant: "destructive" 
        });
      } else {
        toast({ description: `Listing posted successfully with ${uploadedCount}/${images.length} images!` });
        // Clear the form after success
        setTitle("");
        setPrice("");
        setCategory("");
        setDescription("");
        setItemLocation("");
        setImages([]);
        setPreviews([]);
      }

      // RPC function may not exist yet - skip silently if not available
      if (uploadedCount > 0) {
        supabase.rpc('increment_listings_count', { user_id: user.id })
          .then(() => {})
          .catch(() => {});
      }

      // Don't redirect - stay on post page so user can see errors and post more items
      // After a short delay, optionally offer to view the product
      setTimeout(() => {
        const viewProductButton = confirm(`View your new listing? (Click Cancel to post another)`);
        if (viewProductButton) {
          setLocation(`/product/${product.id}`);
        }
      }, 2000);
    } catch (err: any) {
      console.error('Full error details:', err);
      toast({ description: err.message || "Failed to post listing", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const filteredCurrencies = WORLD_CURRENCIES.filter(c =>
    c.code.toLowerCase().includes(currencySearch.toLowerCase()) ||
    c.name.toLowerCase().includes(currencySearch.toLowerCase())
  );

  const selectedCurrency = WORLD_CURRENCIES.find(c => c.code === currency);

  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex justify-between items-center">
        <h1 className="text-xl font-bold">Post an Item</h1>
        <Button variant="ghost" size="sm" onClick={() => setLocation("/")}>Cancel</Button>
      </div>

      <form onSubmit={handlePost} className="p-4 space-y-5">
        {/* Image Upload */}
        <div>
          <label className="block text-sm font-semibold mb-2">Photos <span className="text-muted-foreground font-normal">(up to 5)</span></label>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {previews.map((src, i) => (
              <div key={i} className="w-24 h-24 shrink-0 rounded-xl overflow-hidden relative border border-border shadow-sm">
                <img src={src} className="w-full h-full object-cover" alt="" />
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-black/80">
                  <X size={12} />
                </button>
              </div>
            ))}
            {previews.length < 5 && (
              <label className="w-24 h-24 shrink-0 rounded-xl border-2 border-dashed border-primary/40 flex flex-col items-center justify-center text-primary hover:bg-primary/5 cursor-pointer transition-colors">
                <ImagePlus size={22} />
                <span className="text-[10px] mt-1 font-medium">Add Photo</span>
                <input type="file" className="hidden" accept="image/*" multiple onChange={handleImageSelect} />
              </label>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1">Clear photos attract more buyers. First photo is your cover image.</p>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">Title *</label>
          <Input required value={title} onChange={e => setTitle(e.target.value)}
            placeholder="What are you selling?" className="h-12 rounded-xl" maxLength={100} />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">Category *</label>
          <Select value={category} onValueChange={setCategory} required>
            <SelectTrigger className="h-12 rounded-xl">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              {PRODUCT_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Price + Currency */}
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-sm font-semibold mb-1.5">Price *</label>
            <Input type="number" required value={price} onChange={e => setPrice(e.target.value)}
              placeholder="0.00" className="h-12 rounded-xl" min="0" step="0.01" />
          </div>
          <div className="w-40">
            <label className="block text-sm font-semibold mb-1.5">Currency</label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger className="h-12 rounded-xl">
                <SelectValue>
                  {selectedCurrency ? `${selectedCurrency.code} ${selectedCurrency.symbol}` : currency}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-80">
                <div className="px-2 pt-2 pb-1 sticky top-0 bg-popover z-10">
                  <div className="flex items-center gap-2 bg-muted rounded-lg px-2 py-1.5">
                    <Search size={14} className="text-muted-foreground shrink-0" />
                    <input
                      value={currencySearch}
                      onChange={e => setCurrencySearch(e.target.value)}
                      placeholder="Search currency..."
                      className="bg-transparent text-sm outline-none flex-1 text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
                {filteredCurrencies.map(c => (
                  <SelectItem key={c.code} value={c.code}>
                    <span className="font-mono text-sm">{c.code}</span>
                    <span className="text-muted-foreground text-xs ml-2">{c.symbol} · {c.name}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedCurrency && (
              <p className="text-xs text-muted-foreground mt-1">{selectedCurrency.name}</p>
            )}
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">Location</label>
          <Input value={itemLocation} onChange={e => setItemLocation(e.target.value)}
            placeholder="e.g. New York, NY" className="h-12 rounded-xl" />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold mb-1.5">Description *</label>
          <Textarea required value={description} onChange={e => setDescription(e.target.value)}
            placeholder="Describe your item — condition, size, brand, any defects..." className="min-h-[120px] rounded-xl resize-none" maxLength={1000} />
          <p className="text-xs text-muted-foreground mt-1 text-right">{description.length}/1000</p>
        </div>

        <div className="p-3 bg-muted/50 rounded-xl text-xs text-muted-foreground leading-relaxed">
          By posting, you agree to our <a href="/seller-terms" className="text-primary underline">Seller Terms</a> and confirm this item is legal to sell.
        </div>

        <Button type="submit" className="w-full h-14 rounded-xl text-base font-semibold shadow-md" disabled={loading || !category}>
          {loading ? <Loader2 className="animate-spin" /> : "Post Listing"}
        </Button>
      </form>
    </div>
  );
}
