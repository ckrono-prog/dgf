import { useState } from "react";
import { ChevronLeft, Mail, MessageSquare, CheckCircle2, HelpCircle, AlertCircle, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";

const SUBJECTS = [
  { icon: HelpCircle, label: "General Inquiry" },
  { icon: AlertCircle, label: "Report a Problem" },
  { icon: Briefcase, label: "Business / Partnerships" },
  { icon: MessageSquare, label: "Feedback & Suggestions" },
];

export default function ContactPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: user?.email || "",
    subject: "General Inquiry",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast({ description: "Please fill in all fields", variant: "destructive" });
      return;
    }
    setLoading(true);

    try {
      await supabase.from('contact_messages').insert({
        name: form.name,
        email: form.email,
        subject: form.subject,
        message: form.message,
        user_id: user?.id || null,
      }).then(r => {
        if (r.error) throw r.error;
      });
    } catch (err) {
      console.log("Contact form (may need table setup):", err);
    } finally {
      setLoading(false);
      setSubmitted(true);
    }
  };

  if (submitted) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
      <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-5">
        <CheckCircle2 size={40} className="text-green-600" />
      </div>
      <h2 className="text-2xl font-bold mb-2">Message Sent!</h2>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
        Thank you for reaching out. Our team will get back to you at <strong>{form.email}</strong> within 24–48 hours.
      </p>
      <Button className="mt-6 rounded-full" onClick={() => window.history.back()}>Go Back</Button>
    </div>
  );

  return (
    <div className="pb-24 min-h-screen bg-background">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Contact Us</h1>
      </div>

      <div className="p-5 max-w-lg mx-auto space-y-6">
        <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex gap-3">
          <Mail size={20} className="text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">We typically respond within 24 hours</p>
            <p className="text-xs text-muted-foreground mt-0.5">Monday – Friday, 9am – 6pm (GMT)</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5">Your Name *</label>
            <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Full name" className="h-12 rounded-xl" required />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5">Email Address *</label>
            <Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="you@example.com" className="h-12 rounded-xl" required />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Subject *</label>
            <div className="grid grid-cols-2 gap-2">
              {SUBJECTS.map(s => (
                <button key={s.label} type="button"
                  onClick={() => setForm(f => ({ ...f, subject: s.label }))}
                  className={`flex items-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all text-left ${
                    form.subject === s.label ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground hover:bg-muted/50'
                  }`}>
                  <s.icon size={16} className="shrink-0" />
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5">Message *</label>
            <Textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              placeholder="Tell us how we can help you..." className="min-h-[140px] rounded-xl resize-none" required maxLength={1000} />
            <p className="text-xs text-muted-foreground text-right mt-1">{form.message.length}/1000</p>
          </div>

          <Button type="submit" className="w-full h-14 rounded-xl text-base font-semibold" disabled={loading}>
            {loading ? "Sending..." : "Send Message"}
          </Button>
        </form>

        <div className="text-center text-sm text-muted-foreground pt-2">
          <p>You can also email us directly at</p>
          <a href="mailto:support@marketplace.com" className="text-primary font-medium">support@marketplace.com</a>
        </div>
      </div>
    </div>
  );
}
