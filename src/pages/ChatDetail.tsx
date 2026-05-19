import { useEffect, useState, useRef } from "react";
import { useRoute, Link } from "wouter";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { filterMessage } from "@/lib/chatFilter";
import { ChevronLeft, Send, MoreVertical, AlertCircle, UserCircle, MapPin, Image, ShoppingBag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function ChatDetail() {
  const [, params] = useRoute("/chats/:id");
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [otherUser, setOtherUser] = useState<any>(null);
  const [chatData, setChatData] = useState<any>(null);
  const [attachedProduct, setAttachedProduct] = useState<any>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!params?.id || !user) return;

    async function loadChat() {
      const { data: chat } = await supabase.from('chats')
        .select('buyer_id, seller_id, product_id').eq('id', params!.id).single();
      if (chat) {
        setChatData(chat);
        const otherId = chat.buyer_id === user!.id ? chat.seller_id : chat.buyer_id;
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', otherId).single();
        if (profile) setOtherUser(profile);

        // Load attached product if any
        if (chat.product_id) {
          const { data: prod } = await supabase
            .from('products').select('id, title, price, currency, product_images(*)')
            .eq('id', chat.product_id).single();
          if (prod) setAttachedProduct(prod);
        }
      }

      const { data: msgs } = await supabase.from('messages').select('*')
        .eq('chat_id', params!.id).order('created_at', { ascending: true });
      if (msgs) setMessages(msgs);

      await supabase.from('messages').update({ is_read: true })
        .eq('chat_id', params!.id).neq('sender_id', user!.id);

      if (chat) {
        const isBuyer = chat.buyer_id === user!.id;
        await supabase.from('chats').update(
          isBuyer ? { buyer_unread: 0 } : { seller_unread: 0 }
        ).eq('id', params!.id);
      }

      setTimeout(() => messagesEndRef.current?.scrollIntoView(), 100);
    }
    loadChat();

    const channel = supabase.channel(`chat:${params.id}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'messages',
        filter: `chat_id=eq.${params.id}`
      }, (payload) => {
        setMessages(m => [...m, payload.new]);
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
        if (payload.new.sender_id !== user?.id) {
          supabase.from('messages').update({ is_read: true }).eq('id', payload.new.id);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [params?.id, user]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || !user || !params?.id || sending) return;
    setSending(true);
    try {
      const { data: inserted } = await supabase.from('messages').insert({
        chat_id: params.id,
        sender_id: user.id,
        content: text,
      }).select().single();

      await supabase.from('chats').update({
        last_message: text.slice(0, 100),
        last_message_at: new Date().toISOString(),
      }).eq('id', params.id);

      if (otherUser && inserted) {
        const { data: myProfile } = await supabase.from('profiles').select('username').eq('id', user.id).single();
        await supabase.from('notifications').insert({
          user_id: otherUser.id, type: 'message', title: 'New Message',
          body: `@${myProfile?.username}: ${text.slice(0, 80)}`,
          data: { chat_id: params.id, sender_id: user.id },
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    const result = filterMessage(content);
    if (result.blocked) {
      setWarning(result.warning);
      setTimeout(() => setWarning(null), 5000);
      return;
    }
    const text = content.trim();
    setContent("");
    await sendMessage(text);
  };

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      toast({ description: "Location not supported by your browser" });
      return;
    }
    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const mapUrl = `https://maps.google.com/maps?q=${latitude},${longitude}`;
        const locationMsg = `📍 My Location: ${mapUrl}`;
        await sendMessage(locationMsg);
        setLoadingLocation(false);
      },
      (err) => {
        toast({ description: "Could not get your location. Please allow location access." });
        setLoadingLocation(false);
      }
    );
  };

  const isMapMessage = (text: string) => text.startsWith("📍 My Location: ");
  const extractMapUrl = (text: string) => text.replace("📍 My Location: ", "").trim();

  const formatTime = (ts: string) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (!user) return <div className="p-8 text-center">Please sign in to view messages.</div>;

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header - Fixed at top */}
      <div className="flex items-center gap-3 p-4 border-b border-border bg-card z-20 shrink-0">
        <button onClick={() => window.history.back()} className="p-2 -ml-2 rounded-full hover:bg-muted">
          <ChevronLeft size={24} />
        </button>
        <Link href={otherUser ? `/profile/${otherUser.id}` : '#'} className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-full bg-muted overflow-hidden shrink-0 relative">
            {otherUser?.avatar_url
              ? <img src={otherUser.avatar_url} className="w-full h-full object-cover" alt={otherUser.username} />
              : <UserCircle size={40} className="text-muted-foreground" />
            }
            {otherUser?.is_online && (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-card rounded-full" />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold truncate">{otherUser?.username || 'User'}</h2>
            <p className="text-xs text-muted-foreground">
              {otherUser?.is_online ? <span className="text-green-500 font-medium">Online now</span> : 'View Profile'}
            </p>
          </div>
        </Link>
        <button className="p-2 -mr-2 rounded-full hover:bg-muted"><MoreVertical size={20} /></button>
      </div>

      {/* Attached Product Banner - Fixed below header */}
      {attachedProduct && (
        <Link href={`/product/${attachedProduct.id}`}
          className="flex items-center gap-3 px-4 py-2.5 bg-primary/5 border-b border-primary/10 hover:bg-primary/10 transition-colors z-20 shrink-0">
          <div className="w-10 h-10 rounded-lg bg-muted overflow-hidden shrink-0">
            {attachedProduct.product_images?.[0]?.url
              ? <img src={attachedProduct.product_images[0].url} className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              : <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={16} className="text-muted-foreground" /></div>
            }
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate">{attachedProduct.title}</p>
            <p className="text-xs text-primary font-bold">{attachedProduct.currency} {Number(attachedProduct.price).toLocaleString()}</p>
          </div>
          <span className="text-[10px] text-primary font-medium">View listing →</span>
        </Link>
      )}

      {/* Messages - Scrollable only */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
        {messages.map((msg, i) => {
          const isMe = msg.sender_id === user?.id;
          const showTime = i === messages.length - 1 || messages[i + 1]?.sender_id !== msg.sender_id;
          const isMap = isMapMessage(msg.content);

          return (
            <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className="max-w-[82%]">
                {isMap ? (
                  <div className={`rounded-2xl overflow-hidden ${isMe ? 'rounded-br-sm' : 'rounded-bl-sm'}`}>
                    <div className={`px-3 py-2 text-xs font-medium flex items-center gap-1.5 ${isMe ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>
                      <MapPin size={14} /> Shared Location
                    </div>
                    <a href={extractMapUrl(msg.content)} target="_blank" rel="noopener noreferrer" className="block">
                      <iframe
                        src={`https://maps.google.com/maps?q=${extractMapUrl(msg.content).split('q=')[1]}&output=embed&z=14`}
                        width="220" height="150" className="block border-0"
                        title="Location"
                        loading="lazy"
                      />
                      <div className={`px-3 py-1.5 text-[10px] flex items-center justify-center gap-1 ${isMe ? 'bg-primary/80 text-primary-foreground' : 'bg-muted/80 text-muted-foreground'}`}>
                        Tap to open in Maps
                      </div>
                    </a>
                  </div>
                ) : (
                  <div className={`rounded-2xl px-4 py-2.5 ${isMe ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-muted text-foreground rounded-bl-sm'}`}>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  </div>
                )}
                {showTime && (
                  <p className={`text-[10px] text-muted-foreground mt-1 ${isMe ? 'text-right' : 'text-left'}`}>
                    {formatTime(msg.created_at)}
                    {isMe && <span className="ml-1">{msg.is_read ? '✓✓' : '✓'}</span>}
                  </p>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {warning && (
        <div className="px-4 py-2 bg-destructive/10 text-destructive text-sm font-medium flex items-center justify-center gap-2 border-t border-destructive/20 z-20 shrink-0">
          <AlertCircle size={16} /> {warning}
        </div>
      )}

      {/* Input - Fixed at bottom */}
      <form onSubmit={handleSend} className="p-3 border-t border-border bg-card flex gap-2 items-center shrink-0 z-20">
        <button type="button" onClick={handleShareLocation} disabled={loadingLocation}
          title="Share Location"
          className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors shrink-0 disabled:opacity-40">
          {loadingLocation ? <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" /> : <MapPin size={18} />}
        </button>
        <Input
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 rounded-full h-11 bg-muted border-none focus-visible:ring-1 focus-visible:ring-primary"
        />
        <button type="submit" disabled={!content.trim() || sending}
          className="w-11 h-11 bg-primary text-primary-foreground rounded-full flex items-center justify-center shrink-0 disabled:opacity-40 transition-opacity hover:bg-primary/90">
          <Send size={18} className="ml-0.5" />
        </button>
      </form>
    </div>
  );
}
