import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { ChevronLeft, Star, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

export default function WriteReviewPage() {
  const [, params] = useRoute("/write-review/:sellerId");
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [seller, setSeller] = useState<any>(null);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!user) { setLocation("/auth"); return; }
    if (!params?.sellerId) return;
    supabase.from('profiles').select('*').eq('id', params.sellerId).single().then(({ data }) => {
      if (data) setSeller(data);
    });
  }, [params?.sellerId, user]);

  const ratingLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) { toast({ description: "Please select a star rating", variant: "destructive" }); return; }
    if (!review.trim()) { toast({ description: "Please write your review", variant: "destructive" }); return; }
    if (!user || !params?.sellerId) return;
    if (user.id === params.sellerId) { toast({ description: "You can't review yourself", variant: "destructive" }); return; }
    setLoading(true);
    try {
      const { error } = await supabase.from('reviews').upsert({
        reviewer_id: user.id,
        seller_id: params.sellerId,
        product_id: null,
        rating,
        content: review.trim(),
      }, { onConflict: 'reviewer_id,seller_id,product_id' });
      if (error) throw error;

      const { data: myProfile } = await supabase.from('profiles').select('username').eq('id', user.id).single();
      await supabase.from('notifications').insert({
        user_id: params.sellerId,
        type: 'review',
        title: 'New Review',
        body: `@${myProfile?.username} left you a ${rating}-star review`,
        data: { reviewer_id: user.id },
      });

      setSubmitted(true);
    } catch (err: any) {
      toast({ description: err.message || "Failed to submit review", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
      <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mb-5">
        <CheckCircle2 size={40} className="text-yellow-500" />
      </div>
      <h2 className="text-2xl font-bold mb-2">Review Submitted!</h2>
      <p className="text-muted-foreground text-sm max-w-xs">
        Your {rating}-star review for <strong>@{seller?.username}</strong> has been posted. Thank you for helping the community!
      </p>
      <div className="flex gap-1 mt-4">
        {[1,2,3,4,5].map(i => <Star key={i} size={22} className={i <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted"} />)}
      </div>
      <Button className="mt-6 rounded-full" onClick={() => window.history.back()}>Done</Button>
    </div>
  );

  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Write a Review</h1>
      </div>

      <div className="p-5 max-w-lg mx-auto space-y-6">
        {/* Seller Info */}
        {seller && (
          <div className="flex items-center gap-4 p-4 bg-card border border-border rounded-2xl">
            <div className="w-14 h-14 rounded-full bg-muted overflow-hidden shrink-0">
              {seller.avatar_url
                ? <img src={seller.avatar_url} className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center text-xl font-bold text-muted-foreground">{seller.username?.[0]?.toUpperCase()}</div>
              }
            </div>
            <div>
              <h2 className="font-bold text-base">{seller.full_name || seller.username}</h2>
              <p className="text-sm text-muted-foreground">@{seller.username}</p>
              <div className="flex items-center gap-1 mt-1">
                {[1,2,3,4,5].map(i => <Star key={i} size={12} className={i <= Math.round(seller.rating || 0) ? "fill-yellow-400 text-yellow-400" : "fill-muted text-muted"} />)}
                <span className="text-xs text-muted-foreground ml-1">{(seller.rating || 0).toFixed(1)}</span>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Star Rating */}
          <div>
            <label className="block text-sm font-semibold mb-3">Overall Rating *</label>
            <div className="flex gap-2 justify-center">
              {[1,2,3,4,5].map(star => (
                <button key={star} type="button"
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-110 active:scale-90">
                  <Star size={40}
                    className={`transition-colors ${star <= (hoveredRating || rating) ? 'fill-yellow-400 text-yellow-400' : 'fill-muted text-muted'}`} />
                </button>
              ))}
            </div>
            {(hoveredRating || rating) > 0 && (
              <p className="text-center text-sm font-semibold text-primary mt-2">
                {ratingLabels[hoveredRating || rating]}
              </p>
            )}
          </div>

          {/* Review Text */}
          <div>
            <label className="block text-sm font-semibold mb-1.5">Your Review *</label>
            <Textarea
              value={review}
              onChange={e => setReview(e.target.value)}
              placeholder={`Describe your experience with @${seller?.username}. Was the item as described? Was delivery fast? How was communication?`}
              className="min-h-[160px] rounded-xl resize-none"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground text-right mt-1">{review.length}/500</p>
          </div>

          <div className="p-3 bg-muted/50 rounded-xl text-xs text-muted-foreground">
            Reviews are public and cannot be deleted after posting. Only post honest reviews based on your genuine experience.
          </div>

          <Button type="submit" disabled={loading || rating === 0}
            className="w-full h-14 rounded-xl text-base font-semibold shadow-md">
            {loading ? "Submitting..." : "Post Review"}
          </Button>
        </form>
      </div>
    </div>
  );
}
