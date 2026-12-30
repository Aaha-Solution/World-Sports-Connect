import { Bookmark, Eye, Scale, ArrowRight } from 'lucide-react';
import { calculateAge, computeOverallRating, getInitials, getShortPosition } from '../../utils/clubUtils';

export default function ShortlistView({
  players,
  latestSportsByPlayer,
  compareIds,
  onToggleShortlist,
  onToggleCompare,
  onViewPlayer,
  onBrowseCatalogue,
}) {
  return (
    <section className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Club Shortlist ({players.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Saved prospects synced with your club account in MySQL.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseCatalogue}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer"
        >
          <span>Browse Catalogue</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {players.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
          <Bookmark className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-800">
            Your shortlist is empty
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Bookmark players from the Dashboard or Player Catalogue to track them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {players.map((p) => {
            const sports = latestSportsByPlayer.get(p.id);
            const ovr = computeOverallRating(sports, p);
            const age = calculateAge(p.dateOfBirth);
            const fullName = `${p.firstName} ${p.surname}`;
            const isCompared = compareIds.includes(p.id);

            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-[#042C1F] text-white text-sm font-bold flex items-center justify-center shrink-0">
                      {getInitials(fullName)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {fullName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {getShortPosition(sports?.position)}
                        {age !== null ? ` • ${age} yrs` : ''} •{' '}
                        {p.countryOfBirth || p.campaignCountry || 'Intl'}
                      </div>
                    </div>
                  </div>
                  <div className="px-2.5 py-1 rounded-lg bg-emerald-50 text-center shrink-0">
                    <div className="text-sm font-extrabold text-emerald-700 leading-none">
                      {ovr}
                    </div>
                    <div className="text-[9px] font-bold text-emerald-600 uppercase">
                      OVR
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onToggleShortlist(p)}
                    className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 transition-colors cursor-pointer"
                    title="Remove from shortlist"
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(p)}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${isCompared
                        ? 'bg-amber-50 border-amber-300 text-amber-700'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    title="Toggle compare"
                  >
                    <Scale className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewPlayer(p)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#042C1F] hover:bg-[#064E3B] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Profile</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
