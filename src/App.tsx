import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

import BottomNav from "@/components/BottomNav";
import SideNav from "@/components/SideNav";

import Home from "@/pages/Home";
import Auth from "@/pages/Auth";
import Profile from "@/pages/Profile";
import ProfileView from "@/pages/ProfileView";
import EditProfile from "@/pages/EditProfile";
import PublicProfile from "@/pages/PublicProfile";
import Followers from "@/pages/Followers";
import Following from "@/pages/Following";
import Notifications from "@/pages/Notifications";
import ChatDetail from "@/pages/ChatDetail";
import Chats from "@/pages/Chats";
import ProductDetail from "@/pages/ProductDetail";
import Search from "@/pages/Search";
import Post from "@/pages/Post";
import SellerShop from "@/pages/SellerShop";
import SavedItems from "@/pages/SavedItems";
import Settings from "@/pages/Settings";
import Orders from "@/pages/Orders";
import Terms from "@/pages/Terms";
import SellerTerms from "@/pages/SellerTerms";
import BuyerTerms from "@/pages/BuyerTerms";
import Policies from "@/pages/Policies";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import ReportSeller from "@/pages/ReportSeller";
import WriteReview from "@/pages/WriteReview";
import MyReviews from "@/pages/MyReviews";
import Wallet from "@/pages/Wallet";
import HelpSupport from "@/pages/HelpSupport";
import InviteEarn from "@/pages/InviteEarn";
import OffersCoupons from "@/pages/OffersCoupons";
import Achievements from "@/pages/Achievements";
import MyListings from "@/pages/MyListings";
import KYC from "@/pages/KYC";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function AppShell() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {user && (
        <div className="hidden md:flex md:w-64 lg:w-72 shrink-0">
          <SideNav />
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 pb-20 md:pb-0">
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/auth" component={Auth} />
            <Route path="/search" component={Search} />
            <Route path="/post" component={Post} />
            <Route path="/chats" component={Chats} />
            <Route path="/chats/:id" component={ChatDetail} />
            <Route path="/notifications" component={Notifications} />
            <Route path="/profile/view" component={ProfileView} />
            <Route path="/profile/edit" component={EditProfile} />
            <Route path="/profile" component={Profile} />
            <Route path="/profile/:id" component={PublicProfile} />
            <Route path="/followers/:id" component={Followers} />
            <Route path="/following/:id" component={Following} />
            <Route path="/product/:id" component={ProductDetail} />
            <Route path="/shop/:id" component={SellerShop} />
            <Route path="/saved" component={SavedItems} />
            <Route path="/settings" component={Settings} />
            <Route path="/orders" component={Orders} />
            <Route path="/my-reviews" component={MyReviews} />
            <Route path="/wallet" component={Wallet} />
            <Route path="/help-support" component={HelpSupport} />
            <Route path="/invite-earn" component={InviteEarn} />
            <Route path="/offers-coupons" component={OffersCoupons} />
            <Route path="/achievements" component={Achievements} />
            <Route path="/my-listings" component={MyListings} />
            <Route path="/kyc" component={KYC} />
            <Route path="/terms" component={Terms} />
            <Route path="/seller-terms" component={SellerTerms} />
            <Route path="/buyer-terms" component={BuyerTerms} />
            <Route path="/policies" component={Policies} />
            <Route path="/about" component={About} />
            <Route path="/contact" component={Contact} />
            <Route path="/report-seller/:id" component={ReportSeller} />
            <Route path="/write-review/:sellerId" component={WriteReview} />
            <Route component={NotFound} />
          </Switch>
        </div>
        <div className="md:hidden">
          <BottomNav />
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL?.replace(/\/$/, "") || ""}>
            <AppShell />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
