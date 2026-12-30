import {
  Globe,
  Home,
  Search,
  Bookmark,
  Scale,
  PlaySquare,
  TrendingUp,
  Users,
  Settings,
  ChevronDown,
  Shield,
  ArrowRight,
  LogOut,
  Check,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'catalogue', label: 'Player Catalogue', icon: Search },
  { id: 'shortlist', label: 'Shortlist', icon: Bookmark, showBadge: true },
  { id: 'compare', label: 'Compare Players', icon: Scale },
  { id: 'videos', label: 'Video Library', icon: PlaySquare },
  { id: 'reports', label: 'Scouting Reports', icon: TrendingUp },
  { id: 'requests', label: 'Requests & Contacts', icon: Users },
  { id: 'settings', label: 'Club Settings', icon: Settings },
];

export default function ClubSidebar({
  activeTab,
  onSelectTab,
  clubName,
  shortlistCount,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) {
  const sidebarContent = (
    <aside className="w-[248px] shrink-0 bg-[#042C1F] text-white flex flex-col h-full select-none border-r border-emerald-950/60">
      {/* Brand */}
      <div className="px-5 pt-5 pb-4 flex items-center gap-3">
        <div className="relative flex items-center justify-center shrink-0">
          <Globe className="w-7 h-7 text-white stroke-[1.6]" />
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#34D399] ring-2 ring-[#042C1F]" />
        </div>
        <div className="leading-tight">
          <div className="text-[15px] font-bold tracking-tight text-white">
            Global Sports Talent
          </div>
          <div className="text-[11px] font-medium text-emerald-300/80">
            Club Portal
          </div>
        </div>
      </div>

      {/* Club Account Selector */}
      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={() => {
            onSelectTab('settings');
            onCloseMobile?.();
          }}
          className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 transition-colors cursor-pointer text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-900/90 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-[#34D399]" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {clubName}
              </div>
              <div className="text-[10px] text-emerald-300/75">Club Account</div>
            </div>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-emerald-300/75 shrink-0" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon, showBadge }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectTab(id);
                onCloseMobile?.();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#10B981] text-white shadow-sm shadow-emerald-950/40 font-semibold'
                  : 'text-emerald-100/80 hover:text-white hover:bg-white/8'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0 stroke-[1.85]" />
                <span className="truncate">{label}</span>
              </span>
              {showBadge && (
                <span
                  className={`px-2 py-0.5 text-[11px] font-bold rounded-full ${
                    isActive
                      ? 'bg-white text-[#042C1F]'
                      : 'bg-[#10B981] text-white'
                  }`}
                >
                  {shortlistCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Upgrade Promo Card */}
      <div className="p-4 space-y-3">
        <div className="rounded-2xl bg-gradient-to-br from-[#0B4F38] to-[#062E21] border border-emerald-500/25 p-4 relative overflow-hidden">
          <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-emerald-400/15 blur-xl pointer-events-none" />
          <div className="relative z-10">
            <div className="text-[13px] font-bold text-white leading-snug">
              Upgrade to Pro Scouting
            </div>
            <ul className="mt-2.5 space-y-1.5 text-[11px] text-emerald-100/90">
              <li className="flex items-center gap-1.5">
                <Check className="w-3 h-3 text-[#34D399] shrink-0" />
                <span>Advanced analytics</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3 h-3 text-[#34D399] shrink-0" />
                <span>Extended player data</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="w-3 h-3 text-[#34D399] shrink-0" />
                <span>Priority support</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => {
                onSelectTab('settings');
                onCloseMobile?.();
              }}
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 bg-[#34D399] hover:bg-[#10B981] text-[#042C1F] font-bold text-xs py-2 px-3 rounded-lg transition-colors cursor-pointer"
            >
              <span>Upgrade Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-200/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:block h-screen sticky top-0">{sidebarContent}</div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
