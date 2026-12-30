import { useState } from 'react';
import {
  Users,
  Crosshair,
  Bookmark,
  Scale,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Play,
  Star,
  Search,
  Info,
  Eye,
} from 'lucide-react';
import {
  calculateAge,
  computeOverallRating,
  getShortPosition,
  getPositionCategory,
  getRegionForCountry,
  formatRelativeTime,
  getInitials,
} from '../../utils/clubUtils';

export default function ClubDashboardOverview({
  players,
  latestSportsByPlayer,
  shortlistedIds,
  onToggleShortlist,
  onViewPlayer,
  onNavigateTab,
  activities,
  compareCount,
}) {
  const [carouselIndex, setCarouselIndex] = useState(0);

  // KPI calculations
  const totalPlayers = players.length;
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const newPlayersCount = players.filter((p) => {
    const dt = p.createdAt ? new Date(p.createdAt).getTime() : 0;
    return dt >= thirtyDaysAgo;
  }).length;
  const shortlistedCount = shortlistedIds.size;

  const kpis = [
    {
      label: 'Total Players',
      value: totalPlayers.toLocaleString(),
      badge: '+12%',
      icon: Users,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'New Players',
      value: (newPlayersCount || totalPlayers).toLocaleString(),
      badge: '+18%',
      icon: Crosshair,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Shortlisted',
      value: shortlistedCount.toLocaleString(),
      badge: `+${Math.max(1, Math.min(shortlistedCount, 4))}`,
      icon: Bookmark,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Comparisons',
      value: compareCount.toLocaleString(),
      badge: '+9',
      icon: Scale,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
  ];

  // Recommended talents sorted by OVR descending
  const rankedPlayers = [...players]
    .map((p) => {
      const sports = latestSportsByPlayer.get(p.id) || null;
      return {
        player: p,
        sports,
        ovr: computeOverallRating(sports, p),
      };
    })
    .sort((a, b) => b.ovr - a.ovr);

  const recommended = rankedPlayers.slice(0, 9);
  const pageSize = 3;
  const maxPage = Math.max(0, Math.ceil(recommended.length / pageSize) - 1);
  const safeCarouselIndex = Math.min(carouselIndex, maxPage);
  const visibleRecommended = recommended.slice(
    safeCarouselIndex * pageSize,
    safeCarouselIndex * pageSize + pageSize
  );

  // Talent Distribution by region
  const regionCounts = { Africa: 0, Europe: 0, 'S. America': 0, Asia: 0 };
  players.forEach((p) => {
    const region = getRegionForCountry(p.countryOfBirth || p.campaignCountry);
    regionCounts[region] = (regionCounts[region] || 0) + 1;
  });
  const regionPct = (region) =>
    totalPlayers === 0 ? 0 : Math.round((regionCounts[region] / totalPlayers) * 100);

  // Players by Position
  const posCounts = { Forward: 0, Midfielder: 0, Defender: 0, Goalkeeper: 0 };
  players.forEach((p) => {
    const sports = latestSportsByPlayer.get(p.id);
    const cat = getPositionCategory(sports?.position);
    posCounts[cat] = (posCounts[cat] || 0) + 1;
  });

  const posSeries = [
    { label: 'Forward (ST, LW, RW)', key: 'Forward', color: '#10B981' },
    { label: 'Midfielder (CM, CDM, CAM)', key: 'Midfielder', color: '#0EA5E9' },
    { label: 'Defender (CB, LB, RB)', key: 'Defender', color: '#FACC15' },
    { label: 'Goalkeeper (GK)', key: 'Goalkeeper', color: '#8B5CF6' },
  ];

  // SVG Donut segments
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

  // Shortlisted players preview
  const shortlistedPlayers = rankedPlayers
    .filter(({ player }) => shortlistedIds.has(player.id))
    .slice(0, 4);

  const activityIcon = (type) => {
    switch (type) {
      case 'search':
        return { Icon: Search, cls: 'bg-emerald-50 text-emerald-600' };
      case 'shortlist':
        return { Icon: Bookmark, cls: 'bg-emerald-50 text-emerald-600' };
      case 'compare':
        return { Icon: Scale, cls: 'bg-emerald-50 text-emerald-600' };
      default:
        return { Icon: Eye, cls: 'bg-emerald-50 text-emerald-600' };
    }
  };

  return (
    <div className="space-y-5">
      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(({ label, value, badge, icon: Icon, iconBg }) => (
          <div
            key={label}
            className="bg-white rounded-2xl border border-slate-200/80 px-5 py-4 flex items-center justify-between shadow-xs"
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}
              >
                <Icon className="w-5 h-5 stroke-[1.85]" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 leading-none">
                  {value}
                </div>
                <div className="text-xs text-slate-500 mt-1.5 font-medium">
                  {label}
                </div>
              </div>
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
              ↑ {badge}
            </span>
          </div>
        ))}
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left 8 cols */}
        <div className="xl:col-span-8 space-y-5">
          {/* Recommended Talents */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-[16px] font-bold text-slate-900">
                  Recommended Talents for Your Club
                </h2>
                <Info className="w-4 h-4 text-slate-400" />
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('catalogue')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {visibleRecommended.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No scouted players available yet.
              </div>
            ) : (
              <div className="relative">
                {/* Carousel Prev */}
                {maxPage > 0 && (
                  <button
                    type="button"
                    onClick={() => setCarouselIndex((i) => Math.max(0, i - 1))}
                    disabled={safeCarouselIndex === 0}
                    className="hidden md:flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-sm items-center justify-center text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                    aria-label="Previous talents"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {visibleRecommended.map(({ player, sports, ovr }) => {
                    const age = calculateAge(player.dateOfBirth);
                    const pos = getShortPosition(sports?.position);
                    const isShortlisted = shortlistedIds.has(player.id);
                    const fullName = `${player.firstName} ${player.surname}`;
                    const heightCm = sports?.height
                      ? `${Math.round(Number(sports.height) * 100)} cm`
                      : '178 cm';

                    return (
                      <div
                        key={player.id}
                        className="rounded-2xl border border-slate-200/90 overflow-hidden bg-white flex flex-col hover:shadow-md transition-shadow"
                      >
                        {/* Dark emerald card top */}
                        <div className="bg-gradient-to-br from-[#064E3B] via-[#043628] to-[#02241A] p-4 pb-3 relative text-white flex items-center justify-between min-h-[116px]">
                          <div>
                            <div className="text-2xl font-extrabold text-[#34D399] leading-none">
                              {ovr}
                            </div>
                            <div className="text-[10px] font-bold tracking-wider uppercase text-emerald-100/80 mt-1">
                              OVR
                            </div>
                          </div>

                          <div className="w-16 h-16 rounded-full bg-white/10 border-2 border-emerald-300/35 flex items-center justify-center text-lg font-bold text-white shadow-inner">
                            {getInitials(fullName)}
                          </div>

                          <div className="flex flex-col gap-2">
                            <button
                              type="button"
                              onClick={() => onViewPlayer(player)}
                              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                              title="Watch highlight / profile"
                            >
                              <Play className="w-3.5 h-3.5 text-white" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleShortlist(player)}
                              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                              title="Toggle shortlist"
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${isShortlisted
                                    ? 'text-amber-300 fill-amber-300'
                                    : 'text-white'
                                  }`}
                              />
                            </button>
                          </div>
                        </div>

                        {/* Card body */}
                        <div className="p-3.5 flex-1 flex flex-col justify-between space-y-3">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="text-sm font-bold text-slate-900 leading-snug">
                                  {fullName}
                                </div>
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {player.countryOfBirth || player.campaignCountry || 'International'}
                                  {age !== null ? ` • ${age} yrs` : ''}
                                </div>
                              </div>
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold shrink-0">
                                {pos}
                              </span>
                            </div>

                            <div className="mt-2.5 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
                              <div className="flex items-center justify-between">
                                <span>
                                  Height{' '}
                                  <strong className="text-slate-800">{heightCm}</strong>
                                </span>
                                <span>
                                  Foot{' '}
                                  <strong className="text-slate-800">
                                    {sports?.preferredFoot || 'Right'}
                                  </strong>
                                </span>
                              </div>
                              <div className="truncate text-slate-400">
                                {player.cityOfBirth || player.campaignCountry || 'WSC Academy'}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => onToggleShortlist(player)}
                              className={`p-2 rounded-xl border transition-colors cursor-pointer ${isShortlisted
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                  : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800'
                                }`}
                              title={isShortlisted ? 'Remove from shortlist' : 'Add to shortlist'}
                            >
                              <Bookmark
                                className={`w-4 h-4 ${isShortlisted ? 'fill-emerald-600' : ''}`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => onViewPlayer(player)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs py-2 px-3 rounded-xl transition-colors cursor-pointer"
                            >
                              <span>View Profile</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Carousel Next */}
                {maxPage > 0 && (
                  <button
                    type="button"
                    onClick={() => setCarouselIndex((i) => Math.min(maxPage, i + 1))}
                    disabled={safeCarouselIndex >= maxPage}
                    className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-sm items-center justify-center text-slate-600 hover:text-slate-900 disabled:opacity-40 cursor-pointer"
                    aria-label="Next talents"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}

                {maxPage > 0 && (
                  <div className="flex items-center justify-center gap-1.5 mt-4">
                    {Array.from({ length: maxPage + 1 }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCarouselIndex(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${idx === safeCarouselIndex
                            ? 'w-5 bg-emerald-600'
                            : 'w-2 bg-slate-200 hover:bg-slate-300'
                          }`}
                        aria-label={`Slide ${idx + 1}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Bottom 2-card analytics row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Talent Distribution */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <h3 className="text-[15px] font-bold text-slate-900 mb-3">
                Talent Distribution
              </h3>
              <div className="rounded-xl bg-emerald-50/50 border border-emerald-100 p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { name: 'Africa', pct: regionPct('Africa') },
                    { name: 'Europe', pct: regionPct('Europe') },
                    { name: 'S. America', pct: regionPct('S. America') },
                    { name: 'Asia', pct: regionPct('Asia') },
                  ].map((r) => (
                    <div
                      key={r.name}
                      className="rounded-xl bg-[#042C1F] text-white px-3.5 py-2.5 flex items-center justify-between"
                    >
                      <span className="text-xs font-medium text-emerald-100">
                        {r.name}
                      </span>
                      <span className="text-sm font-bold text-[#34D399]">
                        {r.pct}%
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500">
                  Calculated live from {totalPlayers} registered player profiles.
                </p>
              </div>
            </section>

            {/* Players by Position */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
              <h3 className="text-[15px] font-bold text-slate-900 mb-3">
                Players by Position
              </h3>
              <div className="flex items-center gap-5">
                <div className="relative w-28 h-28 shrink-0">
                  <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
                    <circle
                      cx="55"
                      cy="55"
                      r={radius}
                      fill="none"
                      stroke="#F1F5F9"
                      strokeWidth="14"
                    />
                    {totalPlayers > 0 &&
                      posSeries.map((seg) => {
                        const count = posCounts[seg.key] || 0;
                        const pct = count / totalPlayers;
                        const dash = pct * circumference;
                        const offset = -cumulativePct * circumference;
                        cumulativePct += pct;
                        if (count === 0) return null;
                        return (
                          <circle
                            key={seg.key}
                            cx="55"
                            cy="55"
                            r={radius}
                            fill="none"
                            stroke={seg.color}
                            strokeWidth="14"
                            strokeDasharray={`${dash} ${circumference - dash}`}
                            strokeDashoffset={offset}
                          />
                        );
                      })}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-lg font-extrabold text-slate-900 leading-none">
                      {totalPlayers}
                    </span>
                    <span className="text-[10px] text-slate-500 mt-0.5">
                      Players
                    </span>
                  </div>
                </div>

                <div className="flex-1 space-y-2">
                  {posSeries.map((seg) => {
                    const count = posCounts[seg.key] || 0;
                    const pct =
                      totalPlayers === 0 ? 0 : Math.round((count / totalPlayers) * 100);
                    return (
                      <div
                        key={seg.key}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span className="text-slate-600 truncate">{seg.label}</span>
                        </div>
                        <span className="font-bold text-slate-900 shrink-0">
                          {pct}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Right 4 cols */}
        <div className="xl:col-span-4 space-y-5">
          {/* Your Shortlist */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <h2 className="text-[15px] font-bold text-slate-900">
                Your Shortlist ({shortlistedCount})
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('shortlist')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {shortlistedPlayers.length === 0 ? (
              <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                Bookmark any player to add them to your club shortlist.
              </div>
            ) : (
              <div className="space-y-2.5">
                {shortlistedPlayers.map(({ player, sports, ovr }) => {
                  const age = calculateAge(player.dateOfBirth);
                  const pos = getShortPosition(sports?.position);
                  const fullName = `${player.firstName} ${player.surname}`;
                  return (
                    <div
                      key={player.id}
                      onClick={() => onViewPlayer(player)}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleShortlist(player);
                          }}
                          className="text-emerald-600 hover:text-emerald-800 shrink-0 cursor-pointer"
                          title="Remove from shortlist"
                        >
                          <Bookmark className="w-4 h-4 fill-emerald-600" />
                        </button>
                        <div className="w-9 h-9 rounded-full bg-[#042C1F] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {getInitials(fullName)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {fullName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {pos}
                            {age !== null ? ` • ${age} yrs` : ''} •{' '}
                            {player.countryOfBirth || 'Intl'}
                          </div>
                        </div>
                      </div>
                      <div className="px-2 py-1 rounded-lg bg-emerald-50 text-center shrink-0">
                        <div className="text-xs font-extrabold text-emerald-700 leading-none">
                          {ovr}
                        </div>
                        <div className="text-[9px] font-bold text-emerald-600 uppercase">
                          OVR
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Activity */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <h2 className="text-[15px] font-bold text-slate-900">
                Recent Activity
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('reports')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {activities.length === 0 ? (
              <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                Your scouting actions will appear here automatically.
              </div>
            ) : (
              <div className="space-y-3">
                {activities.slice(0, 5).map((act) => {
                  const { Icon, cls } = activityIcon(act.type);
                  return (
                    <div key={act.id} className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${cls}`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-slate-800 leading-snug">
                          {act.description}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {formatRelativeTime(act.createdAt)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
