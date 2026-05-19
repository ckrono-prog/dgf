import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  ChevronLeft, Moon, Sun, Bell, Shield, Trash2, HelpCircle,
  FileText, Gift, ChevronRight, LogOut, Info, Mail, Scale,
  ShoppingCart, Store, Lock
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Link, useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    if (!user) { setLocation("/auth"); return; }
    supabase.from('profiles').select('dark_mode').eq('id', user.id).single().then(({ data }) => {
      if (data) {
        setDarkMode(data.dark_mode || false);
        if (data.dark_mode) document.documentElement.classList.add('dark');
      }
    });
  }, [user]);

  const toggleDark = async () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    if (user) await supabase.from('profiles').update({ dark_mode: next }).eq('id', user.id);
  };

  const sections = [
    {
      title: "Appearance",
      items: [
        {
          type: "toggle",
          icon: darkMode ? Moon : Sun,
          label: "Dark Mode",
          description: "Switch between light and dark theme",
          value: darkMode,
          onChange: toggleDark,
        },
      ]
    },
    {
      title: "Notifications",
      items: [
        {
          type: "toggle",
          icon: Bell,
          label: "Push Notifications",
          description: "Messages, follows, and order updates",
          value: notifications,
          onChange: () => {
            setNotifications(n => !n);
            toast({ description: "Notification preference updated" });
          },
        },
      ]
    },
    {
      title: "Legal & Policies",
      items: [
        { type: "link", icon: Scale, label: "Terms & Conditions", description: "Our general terms of service", href: "/terms" },
        { type: "link", icon: Store, label: "Seller Terms", description: "Rules and obligations for sellers", href: "/seller-terms" },
        { type: "link", icon: ShoppingCart, label: "Buyer Terms", description: "Rights and rules for buyers", href: "/buyer-terms" },
        { type: "link", icon: Lock, label: "Privacy Policy", description: "How we collect and use your data", href: "/policies" },
      ]
    },
    {
      title: "Company",
      items: [
        { type: "link", icon: Info, label: "About Marketplace", description: "Our mission and story", href: "/about" },
        { type: "link", icon: Mail, label: "Contact Us", description: "Get in touch with our team", href: "/contact" },
        { type: "link", icon: Gift, label: "Invite Friends & Earn", description: "Share your referral link", href: "/invite-earn" },
        { type: "link", icon: HelpCircle, label: "Help Centre", description: "FAQs and guides", href: "/help-support" },
      ]
    },
    {
      title: "Security",
      items: [
        { type: "link", icon: Shield, label: "Privacy & Security", description: "Manage your account security", href: "/policies" },
      ]
    }
  ];

  return (
    <div className="pb-24 min-h-screen bg-muted/30">
      <div className="bg-background border-b border-border p-4 sticky top-0 z-10 flex items-center gap-3">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-xl font-bold">Settings</h1>
      </div>

      <div className="p-4 space-y-5">
        {sections.map(section => (
          <div key={section.title}>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-1 mb-2">{section.title}</p>
            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
              {section.items.map((item: any, i) => {
                const Icon = item.icon;
                const isLast = i === section.items.length - 1;

                if (item.type === "toggle") {
                  return (
                    <div key={i} className={`flex items-center gap-3 p-4 ${!isLast ? 'border-b border-border' : ''}`}>
                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Icon size={20} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.description}</p>
                      </div>
                      <Switch checked={item.value} onCheckedChange={item.onChange} />
                    </div>
                  );
                }

                return (
                  <Link key={i} href={item.href}
                    className={`flex items-center gap-3 p-4 ${!isLast ? 'border-b border-border' : ''} hover:bg-muted/50 transition-colors cursor-pointer`}>
                    <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Icon size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <ChevronRight size={18} className="text-muted-foreground shrink-0" />
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        {/* App Version */}
        <div className="bg-card rounded-2xl border border-border p-4 text-center">
          <p className="text-sm font-semibold text-muted-foreground">Marketplace</p>
          <p className="text-xs text-muted-foreground mt-0.5">Version 1.0.0 · Build {new Date().getFullYear()}</p>
        </div>

        {/* Sign Out */}
        <button onClick={() => { signOut(); setLocation("/"); }}
          className="w-full flex items-center justify-center gap-2 p-4 bg-card border border-border rounded-2xl text-destructive font-semibold hover:bg-destructive/5 transition-colors">
          <LogOut size={18} /> Sign Out
        </button>

        <button
          onClick={async () => {
            if (!confirm("Are you sure you want to delete your account? This cannot be undone.")) return;
            if (!confirm("Final confirmation: all your data will be permanently deleted.")) return;
            if (user) {
              await supabase.from('profiles').delete().eq('id', user.id);
              await signOut();
              setLocation("/");
            }
          }}
          className="w-full flex items-center justify-center gap-2 text-muted-foreground text-sm font-medium py-3 hover:text-destructive transition-colors">
          <Trash2 size={16} /> Delete Account
        </button>
      </div>
    </div>
  );
}
