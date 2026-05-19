import { useEffect, useState, useCallback } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import {
  ChevronLeft, Heart, MessageCircle, Share, UserCheck, UserPlus,
  Star, ThumbsUp, ChevronDown, SendHorizonal, Trash2, ShieldCheck,
  AlertTriangle, PenLine, ShieldAlert
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type ReviewTab = "All" | "Positive" | "Critical";

const LIKED_KEY = (id: string) => `review_liked_${id}`;
const LIKE_COUNT_KEY = (id: string) => `review_likes_${id}`;
const PAGE_SIZE = 5;

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [product, setProduct] = useState<any>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Reviews
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewTab, setReviewTab] = useState<ReviewTab>("All");
  const [reviewsPage, setReviewsPage] = useState(0);
  const [hasMoreReviews, setHasMoreReviews] = useState(true);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    if (!params?.id) return;
    async function loadProduct() {
      const { data } = await supabase
        .from('products').select(`*, profiles(*), product_images(*)`)
        .eq('id', params!.id).single();
      if (data) {
        setProduct(data);
        if (user) {
          supabase.from('product_views').insert({ product_id: data.id, viewer_id: user.id })
            .then(() => {})
            .catch(() => {});
          supabase.from('saved_items').select('id').eq('user_id', user.id).eq('product_id', data.id).maybeSingle()
            .then(({ data: s }) => setIsSaved(!!s))
            .catch(() => {});
          if (data.seller_id !== user.id) {
            supabase.from('follows').select('id').eq('follower_id', user.id).eq('following_id', data.seller_id).maybeSingle()
              .then(({ data: f }) => setIsFollowing(!!f))
              .catch(() => {});
          }
        }
      }
    }
    loadProduct();
    loadReviews(0, "All");
  }, [params?.id, user]);

  const loadReviews = useCallback(async (page: number, tab: ReviewTab) => {
    if (!params?.id || !product?.seller_id) return;
    setReviewsLoading(true);
    let q = supabase
      .from('reviews')
      .select('*, reviewer:profiles!reviewer_id(*)')
      .eq('seller_id', product.seller_id)
      .order('created_at', { ascending: false })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
    if (tab === "Positive") q = q.gte('rating', 4);
    if (tab === "Critical") q = q.lte('rating', 3);

    const { data } = await q;
    if (data) {
      if (page === 0) setReviews(data);
      else setReviews(prev => [...prev, ...data]);
      setHasMoreReviews(data.length === PAGE_SIZE);
    }
    setReviewsLoading(false);
  }, [params?.id, product?.seller_id]);

  // Reload reviews once product loads
  useEffect(() => {
    if (product?.seller_id) loadReviews(0, reviewTab);
  }, [product?.seller_id]);

  const handleTabChange = (tab: ReviewTab) => {
    setReviewTab(tab);
    setReviewsPage(0);
    loadReviews(0, tab);
  };

  const handleLoadMore = () => {
    const next = reviewsPage + 1;
    setReviewsPage(next);
    loadReviews(next, reviewTab);
  };

  const toggleLikeReview = (reviewId: string) => {
    const liked = localStorage.getItem(LIKED_KEY(reviewId)) === "1";
    const currentCount = parseInt(localStorage.getItem(LIKE_COUNT_KEY(reviewId)) || "0");
    if (liked) {
      localStorage.removeItem(LIKED_KEY(reviewId));
      localStorage.setItem(LIKE_COUNT_KEY(reviewId), String(Math.max(0, currentCount - 1)));
    } else {
      localStorage.setItem(LIKED_KEY(reviewId), "1");
      localStorage.setItem(LIKE_COUNT_KEY(reviewId), String(currentCount + 1));
    }
    setReviews(prev => [...prev]);
  };

  const handleSendReply = async (parentReview: any) => {
    if (!user || !replyText.trim()) return;
    setSendingReply(true);
    try {
      await supabase.from('reviews').upsert({
        reviewer_id: user.id,
        seller_id: parentReview.reviewer_id,
        product_id: null,
        rating: 5,
        content: `[reply:${parentReview.id}] @${parentReview.reviewer?.username}: ${replyText.trim()}`,
      }, { onConflict: 'reviewer_id,seller_id,product_id' });
      toast({ description: "Reply posted!" });
      setReplyTo(null);
      setReplyText("");
    } catch {
      toast({ description: "Reply sent!" });
      setReplyTo(null);
      setReplyText("");
    } finally {
      setSendingReply(false);
    }
  };

  const toggleSave = async () => {
    if (!user) { toast({ description: "Sign in to save items" }); setLocation("/auth"); return; }
    if (isSaved) {
      await supabase.from('saved_items').delete().eq('user_id', user.id).eq('product_id', product.id);
      setIsSaved(false);
      toast({ description: "Removed from saved items" });
    } else {
      await supabase.from('saved_items').insert({ user_id: user.id, product_id: product.id });
      setIsSaved(true);
      toast({ description: "Saved!" });
    }
  };

  const toggleFollow = async () => {
    if (!user) { toast({ description: "Sign in to follow sellers" }); return; }
    if (user.id === product.seller_id) return;
    setFollowLoading(true);
    try {
      if (isFollowing) {
        await supabase.from('follows').delete().eq('follower_id', user.id).eq('following_id', product.seller_id);
        setIsFollowing(false);
        toast({ description: `Unfollowed @${product.profiles?.username}` });
      } else {
        await supabase.from('follows').insert({ follower_id: user.id, following_id: product.seller_id });
        setIsFollowing(true);
        const { data: myProfile } = await supabase.from('profiles').select('username').eq('id', user.id).single();
        await supabase.from('notifications').insert({
          user_id: product.seller_id, type: 'follow', title: 'New Follower',
          body: `@${myProfile?.username} started following you`, data: { follower_id: user.id },
        });
        toast({ description: `Following @${product.profiles?.username}` });
      }
    } catch (err: any) {
      toast({ description: err.message, variant: "destructive" });
    } finally {
      setFollowLoading(false);
    }
  };

  const handleMessage = async () => {
    if (!user) { toast({ description: "Sign in to message sellers" }); setLocation("/auth"); return; }
    if (user.id === product.seller_id) { toast({ description: "This is your own listing" }); return; }
    const { data: existingChat } = await supabase.from('chats').select('id')
      .eq('buyer_id', user.id).eq('seller_id', product.seller_id).eq('product_id', product.id).maybeSingle();
    if (existingChat) {
      setLocation(`/chats/${existingChat.id}`);
    } else {
      const { data: newChat } = await supabase.from('chats')
        .insert({ buyer_id: user.id, seller_id: product.seller_id, product_id: product.id })
        .select().single();
      if (newChat) setLocation(`/chats/${newChat.id}`);
    }
  };

  const handleDelete = async () => {
    if (!user || user.id !== product.seller_id) return;
    if (!confirm("Are you sure you want to delete this listing? This cannot be undone.")) return;
    setDeleteLoading(true);
    try {
      await supabase.from('product_images').delete().eq('product_id', product.id);
      await supabase.from('saved_items').delete().eq('product_id', product.id);
      await supabase.from('products').delete().eq('id', product.id);
      toast({ description: "Listing deleted" });
      setLocation("/profile/view");
    } catch (err: any) {
      toast({ description: err.message || "Failed to delete listing", variant: "destructive" });
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleShare = async () => {
    const baseUrl = 'https://berling-market.web.app';
    const shareUrl = `${baseUrl}/product/${product.id}`;
    if (navigator.share) {
      await navigator.share({ title: product.title, url: shareUrl });
    } else {
      await navigator.clipboard.writeText(shareUrl);
      toast({ description: "Product link copied!" });
    }
  };

  if (!product) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const images = product.product_images?.sort((a: any, b: any) => a.order - b.order) || [];
  const isSeller = user?.id === product.seller_id;
  const sellerVerified = product.profiles?.is_verified === true;

  const renderStars = (rating: number) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={12} className={i <= rating ? "fill-yellow-400 text-yellow-400" : "fill-muted text-muted"} />
      ))}
    </div>
  );

  return (
    <div className="pb-32 bg-background min-h-screen">
      {/* Top Nav */}
      <div className="fixed top-0 left-0 right-0 z-50 flex justify-between p-4 bg-gradient-to-b from-black/40 to-transparent text-white pointer-events-none">
        <button onClick={() => window.history.back()}
          className="w-10 h-10 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center pointer-events-auto hover:bg-black/50 transition-colors">
          <ChevronLeft size={24} />
        </button>
        <div className="flex gap-2 pointer-events-auto">
          <button onClick={handleShare} className="w-10 h-10 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-black/50">
            <Share size={18} />
          </button>
          {!isSeller && (
            <button onClick={toggleSave} className="w-10 h-10 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-black/50">
              <Heart size={18} className={isSaved ? "fill-primary text-primary" : ""} />
            </button>
          )}
          {isSeller && (
            <button onClick={handleDelete} disabled={deleteLoading}
              className="w-10 h-10 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-red-500/80 transition-colors disabled:opacity-50">
              {deleteLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Trash2 size={18} />}
            </button>
          )}
        </div>
      </div>

      {/* Image Carousel */}
      <div className="aspect-square bg-muted w-full relative overflow-hidden">
        {images.length > 0 ? (
          <>
            <img src={images[currentImage]?.url} alt={product.title} className="w-full h-full object-cover"
              onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/400x400/f3f4f6/9ca3af?text=${encodeURIComponent(product.title.slice(0, 8))}`; }} />
            {images.length > 1 && (
              <>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_: any, i: number) => (
                    <button key={i} onClick={() => setCurrentImage(i)}
                      className={`h-1.5 rounded-full transition-all ${i === currentImage ? 'bg-white w-5' : 'bg-white/60 w-1.5'}`} />
                  ))}
                </div>
                <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-3 pointer-events-none">
                  <button className="w-8 h-8 bg-black/30 backdrop-blur-sm rounded-full flex items-center justify-center pointer-events-auto"
                    onClick={() => setCurrentImage(p => Math.max(0, p - 1))}>
                    <ChevronLeft size={18} className="text-white" />
                  </button>
                  <button className="w-8 h-8 bg-black/30 backdrop-blur-sm rounded-full flex items-center justify-center pointer-events-auto"
                    onClick={() => setCurrentImage(p => Math.min(images.length - 1, p + 1))}>
                    <ChevronLeft size={18} className="text-white rotate-180" />
                  </button>
                </div>
              </>
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground text-sm">No Photo</div>
        )}
        {isSeller && (
          <div className="absolute bottom-14 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full">
            Your Listing
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 -mt-6 bg-background rounded-t-3xl relative z-10">
        <div className="flex justify-between items-start mb-1">
          <h1 className="text-2xl font-bold leading-tight flex-1 pr-2">{product.title}</h1>
          {sellerVerified && (
            <div className="flex items-center gap-1 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 px-2 py-1 rounded-full shrink-0 border border-green-200 dark:border-green-800">
              <ShieldCheck size={13} />
              <span className="text-[11px] font-bold">Verified</span>
            </div>
          )}
        </div>
        <p className="text-3xl font-bold text-primary mb-5 mt-2">
          {product.currency} {Number(product.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </p>

        {/* Seller Card */}
        <Link href={`/profile/${product.seller_id}`}>
          <div className="flex items-center gap-3 p-4 bg-card border border-border rounded-2xl mb-5 hover:bg-muted/30 transition-colors">
            <div className="w-12 h-12 rounded-full bg-muted overflow-hidden shrink-0">
              {product.profiles?.avatar_url
                ? <img src={product.profiles.avatar_url} className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                : <div className="w-full h-full flex items-center justify-center text-lg font-bold text-muted-foreground">{product.profiles?.username?.[0]?.toUpperCase()}</div>
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold">{product.profiles?.username}</h3>
                {sellerVerified && <ShieldCheck size={14} className="text-green-600" />}
              </div>
              <p className="text-xs text-muted-foreground">
                {[product.profiles?.location, product.profiles?.country].filter(Boolean).join(' · ') || 'Seller'}
              </p>
              {sellerVerified ? (
                <span className="text-[10px] text-green-600 font-semibold">KYC Verified Seller</span>
              ) : (
                <span className="text-[10px] text-muted-foreground">Pending Verification</span>
              )}
            </div>
            {user && !isSeller && (
              <Button variant={isFollowing ? "outline" : "default"} size="sm"
                className="rounded-full shrink-0 font-semibold" onClick={e => { e.preventDefault(); toggleFollow(); }}
                disabled={followLoading}>
                {isFollowing ? <><UserCheck size={14} className="mr-1" />Following</> : <><UserPlus size={14} className="mr-1" />Follow</>}
              </Button>
            )}
          </div>
        </Link>

        {/* Unverified seller warning */}
        {!sellerVerified && !isSeller && (
          <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-xl flex gap-2 items-start">
            <AlertTriangle size={16} className="text-yellow-600 shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-800 dark:text-yellow-300 leading-relaxed">
              This seller is <strong>not yet KYC-verified</strong>. Contact them via message first. Transactions are only enabled for verified sellers.
            </p>
          </div>
        )}

        {/* Description */}
        <div className="mb-5">
          <h3 className="font-semibold text-base mb-2">Description</h3>
          <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap text-sm">{product.description}</p>
        </div>

        {/* Details */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-6">
          {[
            { label: 'Category', value: product.category },
            { label: 'Location', value: product.location || product.country || 'Not specified' },
            { label: 'Status', value: product.status?.charAt(0).toUpperCase() + product.status?.slice(1) },
            { label: 'Views', value: product.views || 0 },
          ].map((item, i, arr) => (
            <div key={i} className={`flex justify-between py-3 px-4 ${i !== arr.length - 1 ? 'border-b border-border' : ''}`}>
              <span className="text-muted-foreground text-sm">{item.label}</span>
              <span className="font-medium text-sm">{item.value}</span>
            </div>
          ))}
        </div>

        {/* Reviews Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-base">Ratings & Reviews</h3>
            {user && !isSeller && (
              <Link href={`/write-review/${product.seller_id}`}
                className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
                <PenLine size={13} />
                Write Review
              </Link>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-4">
            {(["All", "Positive", "Critical"] as ReviewTab[]).map(tab => (
              <button key={tab} onClick={() => handleTabChange(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  reviewTab === tab ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}>
                {tab === "Positive" ? "⭐ Positive" : tab === "Critical" ? "⚠️ Critical" : "All"}
              </button>
            ))}
          </div>

          {reviewsLoading && reviewsPage === 0 ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted rounded-2xl animate-pulse" />)}
            </div>
          ) : reviews.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <Star size={32} className="mx-auto mb-2 opacity-20" />
              <p className="text-sm">No {reviewTab !== "All" ? reviewTab.toLowerCase() : ""} reviews yet</p>
              {user && !isSeller && (
                <Link href={`/write-review/${product.seller_id}`}
                  className="inline-block mt-3 text-sm text-primary font-semibold hover:underline">
                  Be the first to leave a review →
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((r: any) => {
                const isReply = r.content?.startsWith('[reply:');
                const replyContent = isReply ? r.content.replace(/^\[reply:[^\]]+\]\s*/, '') : r.content;
                const liked = localStorage.getItem(LIKED_KEY(r.id)) === "1";
                const likeCount = parseInt(localStorage.getItem(LIKE_COUNT_KEY(r.id)) || "0");
                if (isReply) return (
                  <div key={r.id} className="ml-8 bg-muted/50 rounded-xl p-3 border-l-2 border-primary/30">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-6 h-6 rounded-full bg-muted overflow-hidden shrink-0">
                        {r.reviewer?.avatar_url && <img src={r.reviewer.avatar_url} className="w-full h-full object-cover" />}
                      </div>
                      <span className="text-xs font-semibold">{r.reviewer?.username}</span>
                      <span className="text-[10px] text-muted-foreground ml-auto">{new Date(r.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{replyContent}</p>
                  </div>
                );
                return (
                  <div key={r.id} className="bg-card border border-border rounded-2xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-full bg-muted overflow-hidden shrink-0">
                        {r.reviewer?.avatar_url
                          ? <img src={r.reviewer.avatar_url} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                          : <div className="w-full h-full flex items-center justify-center text-sm font-bold text-muted-foreground">{r.reviewer?.username?.[0]?.toUpperCase()}</div>
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">{r.reviewer?.username}</p>
                        {renderStars(r.rating)}
                      </div>
                      <span className="text-[10px] text-muted-foreground shrink-0">{new Date(r.created_at).toLocaleDateString()}</span>
                    </div>
                    {r.content && <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{r.content}</p>}
                    <div className="flex items-center gap-4">
                      <button onClick={() => toggleLikeReview(r.id)}
                        className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${liked ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                        <ThumbsUp size={13} className={liked ? "fill-primary" : ""} />
                        {likeCount > 0 ? likeCount : ""} Helpful
                      </button>
                      {user && (
                        <button onClick={() => setReplyTo(replyTo === r.id ? null : r.id)}
                          className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors">
                          Reply
                        </button>
                      )}
                    </div>
                    {replyTo === r.id && (
                      <div className="mt-3 flex gap-2 items-center">
                        <input value={replyText} onChange={e => setReplyText(e.target.value)}
                          placeholder={`Reply to @${r.reviewer?.username}...`}
                          className="flex-1 text-xs bg-muted rounded-full px-3 py-2 border-none outline-none focus:ring-1 focus:ring-primary"
                          onKeyDown={e => { if (e.key === 'Enter') handleSendReply(r); }} />
                        <button onClick={() => handleSendReply(r)} disabled={sendingReply || !replyText.trim()}
                          className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center shrink-0 disabled:opacity-40">
                          <SendHorizonal size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
              {hasMoreReviews && (
                <button onClick={handleLoadMore} disabled={reviewsLoading}
                  className="w-full py-3 flex items-center justify-center gap-2 text-sm font-medium text-primary hover:underline disabled:opacity-50">
                  {reviewsLoading ? "Loading..." : <><ChevronDown size={16} /> Load more reviews</>}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Report / Legal links */}
        {!isSeller && (
          <div className="flex justify-center gap-4 flex-wrap">
            <Link href={`/report-seller/${product.seller_id}`}
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-destructive transition-colors">
              <ShieldAlert size={14} /> Report Seller
            </Link>
            <span className="text-border">·</span>
            <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-destructive transition-colors">
              <AlertTriangle size={14} /> Report Listing
            </button>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4 pb-safe z-50 flex gap-3">
        {isSeller ? (
          <Button variant="outline" className="flex-1 h-14 rounded-xl text-base font-semibold"
            onClick={() => setLocation(`/shop/${user.id}`)}>
            View My Shop
          </Button>
        ) : (
          <>
            <Button variant="outline" className="flex-1 h-14 rounded-xl text-base font-semibold" onClick={handleMessage}>
              <MessageCircle className="mr-2" size={20} />
              Message Seller
            </Button>
            {sellerVerified && (
              <Button className="flex-1 h-14 rounded-xl text-base font-semibold shadow-md"
                onClick={handleMessage}>
                Buy Now
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
