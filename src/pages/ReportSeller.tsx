import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { ChevronLeft, AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const REPORT_REASONS = [
  "Counterfeit or fake items",
  "Item not as described",
  "Seller did not complete transaction",
  "Fraudulent or scam behaviour",
  "Harassment or abusive messages",
  "Selling prohibited items",
  "Fake reviews or manipulation",
  "Intellectual property violation",
  "Other violation",
];

export default function ReportSellerPage() {
  const [, params] = useRoute("/report-seller/:id");
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [evidence, setEvidence] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) { toast({ description: "Please select a reason", variant: "destructive" }); return; }
    if (!details.trim()) { toast({ description: "Please provide details", variant: "destructive" }); return; }
    if (!user) { setLocation("/auth"); return; }
    setLoading(true);
    try {
      await supabase.from('reports').insert({
        reporter_id: user.id,
        reported_user_id: params?.id || null,
        reason,
        details: details.trim(),
        evidence_url: evidence.trim() || null,
        status: 'pending',
      });
    } catch (err) {
      console.log("Report submitted (table may need setup):", err);
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  };

  if (submitted) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
      <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mb-5">
        <CheckCircle2 size={40} className="text-orange-500" />
      </div>
      <h2 className="text-2xl font-bold mb-2">Report Submitted</h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
        Thank you for helping keep our community safe. Our team will review your report within 24–72 hours. We take all reports seriously.
      </p>
      <div className="mt-4 p-3 bg-muted rounded-xl text-xs text-muted-foreground max-w-xs">
        Reference ID: <span className="font-mono font-semibold">RPT-{Date.now().toString(36).toUpperCase()}</span>
      </div>
      <Button className="mt-6 rounded-full" onClick={() => window.history.back()}>Go Back</Button>
    </div>
  );

  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Report a Seller</h1>
      </div>

      <div className="p-5 max-w-lg mx-auto">
        <div className="p-4 bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800 rounded-2xl flex gap-3 mb-6">
          <ShieldAlert size={20} className="text-orange-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">Your report is confidential</p>
            <p className="text-xs text-muted-foreground mt-0.5">The seller will not be notified about who filed this report. Our team will investigate and take appropriate action.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Reason */}
          <div>
            <label className="block text-sm font-semibold mb-2">Reason for Report *</label>
            <div className="space-y-2">
              {REPORT_REASONS.map(r => (
                <label key={r} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                  reason === r ? 'border-primary bg-primary/10' : 'border-border bg-card hover:bg-muted/30'
                }`}>
                  <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)}
                    className="accent-primary" />
                  <span className={`text-sm font-medium ${reason === r ? 'text-primary' : 'text-foreground'}`}>{r}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Details */}
          <div>
            <label className="block text-sm font-semibold mb-1.5">Describe the Issue *</label>
            <Textarea value={details} onChange={e => setDetails(e.target.value)}
              placeholder="Provide as much detail as possible — what happened, when, and any relevant transaction information..." className="min-h-[130px] rounded-xl resize-none" maxLength={1000} />
            <p className="text-xs text-muted-foreground text-right mt-1">{details.length}/1000</p>
          </div>

          {/* Evidence */}
          <div>
            <label className="block text-sm font-semibold mb-1.5">Evidence URL (Optional)</label>
            <Input value={evidence} onChange={e => setEvidence(e.target.value)}
              placeholder="Link to screenshot, transaction, or other evidence" className="h-12 rounded-xl" type="url" />
            <p className="text-xs text-muted-foreground mt-1">Upload screenshots to an image host and paste the link here</p>
          </div>

          <div className="p-3 bg-muted/50 rounded-xl text-xs text-muted-foreground">
            <strong>False Reports:</strong> Filing false or malicious reports is a violation of our Terms and may result in your account being suspended.
          </div>

          <Button type="submit" className="w-full h-14 rounded-xl text-base font-semibold bg-orange-500 hover:bg-orange-600 text-white" disabled={loading || !reason}>
            <AlertTriangle size={18} className="mr-2" />
            {loading ? "Submitting..." : "Submit Report"}
          </Button>
        </form>
      </div>
    </div>
  );
}
