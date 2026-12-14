import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
  Car,
  MapPin,
  Phone,
  LogOut,
  User,
  Users,
  Radio,
  CreditCard,
  Sparkles,
  MessageCircle,
  Settings,
  FileText,
  Menu,
  X,
  IdCard,
  Tags,
  LifeBuoy,
  UserCheck,
  Building2,
  Gift,
  Images,
  Layers,
  Star,
  Download,
} from 'lucide-react';
import { Logo } from './components/common/Logo';
import { AdminLoginPage } from './components/auth/AdminLoginPage';
import { AdminOpsHome } from './components/admin/AdminOpsHome';
import { InquiriesDesk } from './components/admin/InquiriesDesk';
import { AdminChatsView } from './components/admin/AdminChatsView';
import { AllCarListingsView } from './components/admin/AllCarListingsView';
import { AgencyTourPostsManager } from './components/admin/AgencyTourPostsManager';
import { HotelsManager } from './components/admin/HotelsManager';
import { BannersManager } from './components/admin/BannersManager';
import { ReferralsManager } from './components/admin/ReferralsManager';
import { AllUsersView } from './components/admin/AllUsersView';
import { RatingsReviewsView } from './components/admin/RatingsReviewsView';
import { AllDriversView } from './components/admin/AllDriversView';
import { AllVehiclesView } from './components/admin/AllVehiclesView';
import { CarCatalogView } from './components/admin/CarCatalogView';
import { CarTypesView } from './components/admin/CarTypesView';
import { KycDesk, type KycKind } from './components/admin/KycDesk';
import { AllPaymentsView, PlansCatalogView } from './components/admin/PlansPaymentsView';
import { PlanSubscribersView } from './components/admin/PlanSubscribersView';
import { SupportTicketsView } from './components/admin/SupportTicketsView';
import { AdminProfileSettings } from './components/admin/AdminProfileSettings';
import { LegalPagesView } from './components/admin/LegalPagesView';
import { api, getToken, setToken } from './lib/api';
import type { AdminTab } from './lib/tabs';
import { SessionSplash } from './components/common/AdminLoading';
import { useNewDealAlerts } from './hooks/useNewDealAlerts';
import { NewDealAlertPopup } from './components/common/NewDealAlertPopup';
import { useNewTourAlerts } from './hooks/useNewTourAlerts';
import { NewTourAlertPopup } from './components/common/NewTourAlertPopup';
import { usePwaInstall } from './hooks/usePwaInstall';
import { InstallAppBanner } from './components/common/InstallAppBanner';

export type { AdminTab };

interface AdminUser {
  id?: string;
  email: string;
  name: string;
  role: string;
  phone?: string;
}

const ADMIN_TABS: AdminTab[] = [
  'dashboard',
  'kyc',
  'users-verified',
  'drivers-verified',
  'cars-verified',
  'car-catalog',
  'car-types',
  'live-cars',
  'agency-tour-posts',
  'hotels',
  'banners',
  'referrals',
  'deals',
  'ratings',
  'chats',
  'support-tickets',
  'plans',
  'subscribers',
  'payments',
  'legal',
  'settings',
];

function tabFromHash(): AdminTab {
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as AdminTab;
  return ADMIN_TABS.includes(raw) ? raw : 'dashboard';
}

export function App() {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [activeTab, setActiveTabState] = useState<AdminTab>(() => tabFromHash());
  const [kycKind, setKycKind] = useState<KycKind>('users');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const setActiveTab = (tab: AdminTab) => {
    setActiveTabState(tab);
    const hash = `#${tab}`;
    if (window.location.hash !== hash) window.location.hash = hash;
  };

  useEffect(() => {
    const onHashChange = () => setActiveTabState(tabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
  const { current: dealAlert, dismiss: dismissDealAlert } = useNewDealAlerts(Boolean(adminUser));
  const { current: tourAlert, dismiss: dismissTourAlert } = useNewTourAlerts(Boolean(adminUser));
  const pwa = usePwaInstall();

  useEffect(() => {
    const boot = async () => {
      if (!getToken()) {
        setChecking(false);
        return;
      }
      try {
        const me = await api<{ user: any; isAdmin?: boolean }>('/auth/me');
        if (!me.isAdmin) {
          setToken(null);
          setChecking(false);
          return;
        }
        setAdminUser({
          id: me.user?.id,
          name: me.user?.name || 'Ride Bhai Admin',
          email: me.user?.email || 'admin@ridebhai.in',
          phone: me.user?.phone,
          role: 'Platform Administrator',
        });
      } catch (err: any) {
        // Only drop the saved session on an actual auth rejection (expired/invalid token).
        // A network error (API unreachable, server still starting) must not sign the admin out.
        if (err?.code === 'unauthenticated' || err?.code === 'forbidden') {
          setToken(null);
        }
      } finally {
        setChecking(false);
      }
    };
    boot();
  }, []);

  const handleLoginSuccess = (user: AdminUser) => {
    setAdminUser(user);
    localStorage.removeItem('ridebhai_admin_session');
  };

  const handleLogout = () => {
    setAdminUser(null);
    setToken(null);
    localStorage.removeItem('ridebhai_admin_session');
  };

  if (checking) {
    return <SessionSplash />;
  }

  if (!adminUser) {
    return <AdminLoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  const menu: { id: AdminTab; label: string; icon: typeof Car }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'kyc', label: 'KYC', icon: ShieldCheck },
    { id: 'users-verified', label: 'All users verified', icon: Users },
    { id: 'drivers-verified', label: 'All driver verified', icon: IdCard },
    { id: 'cars-verified', label: 'All cars verified', icon: Car },
    { id: 'car-catalog', label: 'Car catalog', icon: Tags },
    { id: 'car-types', label: 'Car types', icon: Layers },
    { id: 'live-cars', label: 'Live cars', icon: Radio },
    { id: 'agency-tour-posts', label: 'All tours', icon: MapPin },
    { id: 'hotels', label: 'Hotels', icon: Building2 },
    { id: 'banners', label: 'Promo banners', icon: Images },
    { id: 'referrals', label: 'Refer & Earn', icon: Gift },
    { id: 'deals', label: 'Inquiries', icon: Phone },
    { id: 'ratings', label: 'Ratings & Reviews', icon: Star },
    { id: 'chats', label: 'Direct chats', icon: MessageCircle },
    { id: 'support-tickets', label: 'Support tickets', icon: LifeBuoy },
    { id: 'plans', label: 'Plans', icon: Sparkles },
    { id: 'subscribers', label: 'Plan subscribers', icon: UserCheck },
    { id: 'payments', label: 'Payment', icon: CreditCard },
    { id: 'legal', label: 'Website', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const titles: Record<AdminTab, string> = {
    dashboard: 'Operations dashboard',
    kyc: 'KYC',
    'users-verified': 'All users verified',
    'drivers-verified': 'All driver verified',
    'cars-verified': 'All cars verified',
    'car-catalog': 'Car catalog',
    'car-types': 'Car types & body categories',
    'live-cars': 'Live cars',
    'agency-tour-posts': 'All tours',
    hotels: 'Hotels',
    banners: 'Promo banners',
    referrals: 'Refer & Earn',
    deals: 'Inquiries',
    ratings: 'Ratings & Reviews',
    chats: 'Direct chats',
    'support-tickets': 'Support & help tickets',
    plans: 'Plans',
    subscribers: 'Plan subscribers',
    payments: 'Payment',
    legal: 'Website content',
    settings: 'Settings',
  };

  const mobileQuickTabs: { id: AdminTab; label: string; icon: typeof Car }[] = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'kyc', label: 'KYC', icon: ShieldCheck },
    { id: 'deals', label: 'Inquiries', icon: Phone },
    { id: 'live-cars', label: 'Live Cars', icon: Radio },
  ];

  return (
    <div className="h-[100dvh] bg-[#F4F1EA] text-[#1C1C1C] flex font-sans overflow-hidden">
      {(dealAlert || tourAlert) && (
        <div className="fixed top-4 left-4 right-4 sm:left-auto sm:right-4 z-[80] sm:w-full sm:max-w-sm flex flex-col gap-3">
          {dealAlert && (
            <NewDealAlertPopup
              deal={dealAlert}
              onDismiss={dismissDealAlert}
              onView={() => {
                dismissDealAlert();
                setActiveTab('deals');
              }}
            />
          )}

          {tourAlert && (
            <NewTourAlertPopup
              alert={tourAlert}
              onDismiss={dismissTourAlert}
              onView={() => {
                dismissTourAlert();
                setActiveTab('agency-tour-posts');
              }}
            />
          )}
        </div>
      )}

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[1px] lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 max-w-[85vw] bg-[#1C1C1C] text-white flex flex-col border-r border-white/10 h-[100dvh] transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between pt-[max(1.25rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={() => {
              setActiveTab('dashboard');
              setSidebarOpen(false);
            }}
            className="flex items-center gap-3 text-left active-press"
            title="Go to Admin Dashboard"
          >
            <Logo size="sm" showTagline={false} variant="light" />
            <span className="px-2 py-0.5 bg-[#F15A24] text-white font-extrabold text-[9px] uppercase rounded-md">
              Live
            </span>
          </button>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden p-2 rounded-xl hover:bg-white/10" aria-label="Close navigation menu">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5">
          {menu.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-3 lg:py-2.5 rounded-xl text-xs font-bold transition-colors ${isActive ? 'bg-[#F15A24] text-white' : 'text-white/70 hover:bg-white/10'
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
        {!pwa.isStandalone && (
          <div className="p-4 border-t border-white/10 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                pwa.triggerInstall();
              }}
              className="w-full py-2.5 px-3 rounded-xl brand-gradient text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-sm active-press"
            >
              <Download className="w-4 h-4" />
              <span>Install Mobile App</span>
            </button>
          </div>
        )}
      </aside>

      <div className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#EBE5D8] px-3 sm:px-6 py-2.5 sm:py-3.5 pt-[max(0.625rem,env(safe-area-inset-top))] flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#FAF6EE] border border-[#EBE5D8] active-press shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="truncate">
              <h1 className="text-sm sm:text-lg font-extrabold truncate">{titles[activeTab]}</h1>
              <p className="text-[11px] text-[#6B6B6B] hidden sm:block">
                {activeTab === 'dashboard'
                  ? 'Charts for KYC, listings, inquiries, chats and payments'
                  : 'Users, KYC, vehicles, live cars and tours'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!pwa.isStandalone && (
              <button
                type="button"
                onClick={pwa.triggerInstall}
                className="lg:hidden py-2 px-2.5 bg-[#1C1C1C] text-white text-[11px] font-extrabold rounded-xl flex items-center gap-1 active-press"
                title="Install Admin App"
              >
                <Download className="w-3.5 h-3.5 text-[#F15A24]" />
                <span>App</span>
              </button>
            )}
            <div className="hidden xs:flex sm:flex items-center gap-2.5 bg-white border border-[#EBE5D8] rounded-2xl px-2.5 sm:px-3.5 py-1.5 shadow-2xs">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#FFF0EB] text-[#F15A24] flex items-center justify-center">
                <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-extrabold leading-tight text-[#1C1C1C]">{adminUser.name || 'Ride Bhai Admin'}</p>
                <p className="text-[10px] text-[#6B6B6B] font-bold">{adminUser.email || 'admin@ridebhai.com'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="py-2 px-2.5 sm:px-3.5 bg-[#FFF0EB] text-[#D64545] text-xs font-extrabold rounded-xl sm:rounded-2xl border border-[#FFD8CB] flex items-center gap-1.5 active-press"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <InstallAppBanner
          showBanner={pwa.showBanner}
          showGuide={pwa.showIosGuide}
          isIos={pwa.isIos}
          hasNativePrompt={pwa.hasNativePrompt}
          onInstall={pwa.triggerInstall}
          onDismissBanner={pwa.dismissBanner}
          onCloseGuide={() => pwa.setShowIosGuide(false)}
        />

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-6 lg:p-8 pb-24 lg:pb-8">
          {activeTab === 'dashboard' ? (
            <AdminOpsHome
              onOpen={(tab, kind) => {
                if (kind) setKycKind(kind);
                setActiveTab(tab);
              }}
            />
          ) : (
            <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 lg:p-8 border border-[#EBE5D8] shadow-card overflow-x-auto">
              {activeTab === 'kyc' && <KycDesk kind={kycKind} onKindChange={setKycKind} />}
              {activeTab === 'users-verified' && <AllUsersView verifiedOnly />}
              {activeTab === 'drivers-verified' && <AllDriversView verifiedOnly />}
              {activeTab === 'cars-verified' && <AllVehiclesView verifiedOnly />}
              {activeTab === 'car-catalog' && (
                <CarCatalogView onNavigateTypes={() => setActiveTab('car-types')} />
              )}
              {activeTab === 'car-types' && (
                <CarTypesView onNavigateCatalog={() => setActiveTab('car-catalog')} />
              )}
              {activeTab === 'live-cars' && <AllCarListingsView />}
              {activeTab === 'agency-tour-posts' && <AgencyTourPostsManager />}
              {activeTab === 'hotels' && <HotelsManager />}
              {activeTab === 'banners' && <BannersManager />}
              {activeTab === 'referrals' && <ReferralsManager />}
              {activeTab === 'deals' && <InquiriesDesk />}
              {activeTab === 'ratings' && <RatingsReviewsView />}
              {activeTab === 'chats' && <AdminChatsView />}
              {activeTab === 'support-tickets' && <SupportTicketsView />}
              {activeTab === 'plans' && <PlansCatalogView />}
              {activeTab === 'subscribers' && <PlanSubscribersView />}
              {activeTab === 'payments' && <AllPaymentsView />}
              {activeTab === 'legal' && <LegalPagesView />}
              {activeTab === 'settings' && (
                <AdminProfileSettings adminUser={adminUser} onUpdated={setAdminUser} />
              )}
            </div>
          )}
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile quick navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EBE5D8] px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
        >
          {mobileQuickTabs.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-xl text-[10px] font-extrabold transition-colors active-press ${
                  isActive ? 'text-[#F15A24]' : 'text-[#6B6B6B]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-xl text-[10px] font-extrabold text-[#6B6B6B] active-press"
          >
            <Menu className="w-5 h-5" />
            <span>More</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
