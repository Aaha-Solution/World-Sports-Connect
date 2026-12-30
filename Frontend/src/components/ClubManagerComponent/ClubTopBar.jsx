import { useRef, useEffect } from 'react';
import { Search, Bell, HelpCircle, ChevronDown, Menu } from 'lucide-react';
import { getInitials } from '../../utils/clubUtils';

const TAB_TITLES = {
  dashboard: 'Dashboard',
  catalogue: 'Player Catalogue',
  shortlist: 'Shortlist',
  compare: 'Compare Players',
  videos: 'Video Library',
  reports: 'Scouting Reports',
  requests: 'Requests & Contacts',
  settings: 'Club Settings',
};

export default function ClubTopBar({
  activeTab,
  clubName,
  search,
  onSearchChange,
  onSearchSubmit,
  onOpenMobileMenu,
  onSelectTab,
  unreadNotifications = 1,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const title = TAB_TITLES[activeTab] || 'Dashboard';

  return (
    <header className="sticky top-0 z-30 bg-[#F8FAF9]/95 backdrop-blur-md border-b border-slate-200/80 px-5 lg:px-7 py-3.5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: Title + Welcome */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-tight">
              {title}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Welcome back, <span className="font-medium text-slate-700">{clubName}</span> 👋
            </p>
          </div>
        </div>

        {/* Right: Search + Actions + Avatar */}
        <div className="flex items-center gap-3 flex-1 sm:flex-initial justify-end">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit?.();
            }}
            className="relative flex-1 sm:w-[320px] md:w-[360px]"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search players, clubs, countries or positions..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-16 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
            />
            <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-slate-200 bg-slate-50 text-[10px] font-medium text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2">
              Ctrl + K
            </span>
          </form>

          <button
            type="button"
            onClick={() => onSelectTab('requests')}
            className="relative p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('reports')}
            className="hidden sm:inline-flex p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Help & Scouting Guide"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            className="inline-flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-[#042C1F] text-white text-[11px] font-bold flex items-center justify-center">
              {getInitials(clubName)}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>
        </div>
      </div>
    </header>
  );
}
