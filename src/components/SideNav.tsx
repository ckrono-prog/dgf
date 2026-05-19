import { Link, useLocation } from "wouter";
import { Home, MessageCircle, PlusCircle, User, Search, Bell, ShoppingBag, ShoppingCart, Heart, Tag, Star, Wallet, Settings, HelpCircle, Gift, CheckSquare } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function SideNav() {
  const [location] = useLocation();
  const { user } = useAuth();
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const fetchCounts = async () => {
      const { data: chats } = await supabase
        .from('chats').select('buyer_id, seller_id, buyer_unread, seller_unread')
        .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`);
      if (chats) {
        let count = 0;
        chats.forEach((c: any) => {
          if (c.buyer_id === user.id) count += c.buyer_unread;
          if (c.seller_id === user.id) count += c.seller_unread;
        });
        setUnreadMessages(count);
      }
      const { count: notifCount } = await supabase
        .from('notifications').select('id', { count: 'exact', head: true })
        .eq('user_id', user.id).eq('is_read', false);
      setUnreadNotifications(notifCount || 0);
    };
    fetchCounts();

    const msgChannel = supabase.channel('sidenav_msgs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chats' }, fetchCounts)
      .subscribe();
    const notifChannel = supabase.channel('sidenav_notifs')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => setUnreadNotifications(c => c + 1))
      .subscribe();

    return () => { supabase.removeChannel(msgChannel); supabase.removeChannel(notifChannel); };
  }, [user]);

  const mainNavItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/chats", icon: MessageCircle, label: "Messages", badge: unreadMessages },
    { href: "/post", icon: PlusCircle, label: "Post Item" },
    { href: "/search", icon: Search, label: "Search" },
  ];

  const sections = [
    {
      id: "shopping",
      title: "Shopping",
      items: [
        { icon: ShoppingCart, label: "Orders & Purchases", href: "/orders" },
        { icon: Heart, label: "Saved Items", href: "/saved" },
        { icon: Tag, label: "Offers & Coupons", href: "/offers-coupons" },
      ]
    },
    {
      id: "account",
      title: "Account",
      items: [
        { icon: User, label: "Profile", href: "/profile" },
        { icon: CheckSquare, label: "Verify Your Account", href: "/kyc" },
        { icon: Star, label: "My Reviews", href: "/my-reviews" },
        { icon: Wallet, label: "Wallet", href: "/wallet" },
        { icon: Bell, label: "Notifications", href: "/notifications", badge: unreadNotifications },
      ]
    },
    {
      id: "settings",
      title: "More",
      items: [
        { icon: Settings, label: "Settings", href: "/settings" },
        { icon: HelpCircle, label: "Help & Support", href: "/help-support" },
        { icon: Gift, label: "Invite & Earn", href: "/invite-earn" },
      ]
    }
  ];

  const isActiveLink = (href: string) => {
    return location === href || (href !== '/' && location.startsWith(href));
  };

  return (
    <div className="flex flex-col h-screen sticky top-0 p-4">
      <Link href="/" className="flex items-center gap-2 px-3 py-4 mb-4">
        <div className="w-8 h-8 bg-primary text-primary-foreground rounded-xl flex items-center justify-center">
          <ShoppingBag size={18} />
        </div>
        <span className="text-xl font-bold text-primary">Marketplace</span>
      </Link>

      <nav className="flex-1 space-y-4 overflow-y-auto">
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = isActiveLink(item.href);
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-colors relative ${isActive ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'}`}>
              <div className="relative">
                <Icon size={20} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                ) : null}
              </div>
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}

        {sections.map((section) => (
          <div key={section.id}>
            <h3 className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-4">{section.title}</h3>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = isActiveLink(item.href);
                return (
                  <Link key={item.href} href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors relative text-sm ${isActive ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'}`}>
                    <div className="relative">
                      <Icon size={18} />
                      {item.badge && item.badge > 0 ? (
                        <span className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                          {item.badge > 9 ? '9+' : item.badge}
                        </span>
                      ) : null}
                    </div>
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}
