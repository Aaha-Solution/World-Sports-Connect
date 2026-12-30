import { Scale, X, ArrowRight } from 'lucide-react';
import { calculateAge, computeOverallRating, getInitials, getShortPosition } from '../../utils/clubUtils';

export default function ComparePlayersView({
  comparedPlayers,
  latestMedicalByPlayer,
  latestSportsByPlayer,
  onRemoveCompare,
  onViewPlayer,
  onBrowseCatalogue,
}) {
  const rows = [
    { label: 'Position', get: (_p, s) => getShortPosition(s?.position) },
    { label: 'Age', get: (p) => (calculateAge(p.dateOfBirth) !== null ? `${calculateAge(p.dateOfBirth)} yrs` : '—') },
    { label: 'Country', get: (p) => p.countryOfBirth || p.campaignCountry || '—' },
    { label: 'Preferred Foot', get: (_p, s) => s?.preferredFoot || '—' },
    { label: 'Height', get: (_p, s) => (s?.height ? `${s.height} m` : '—') },
    { label: 'Medical Status', get: (_p, _s, m) => (m ? 'Cleared' : 'Pending') },
    { label: 'Explosiveness', get: (_p, s) => s?.explosiveness || '—' },
    { label: 'Shooting Accuracy', get: (_p, s) => s?.shootingAccuracy || '—' },
    { label: 'Ball Control', get: (_p, s) => s?.ballControl || '—' },
    { label: 'Endurance', get: (_p, s) => s?.endurance || '—' },
    { label: 'Sprint 60m', get: (_p, s) => s?.sprint60m || '—' },
  ];

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Compare Players ({comparedPlayers.length}/3)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Side-by-side technical, physical, and medical evaluation comparison.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseCatalogue}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold transition-colors cursor-pointer"
        >
          <span>Select Players</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {comparedPlayers.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
          <Scale className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-700">
            No players selected for comparison
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Click the scale icon on any player in the Catalogue or Shortlist to compare up to 3 players.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase w-44">
                  Attribute
                </th>
                {comparedPlayers.map((p) => {
                  const sports = latestSportsByPlayer.get(p.id);
                  const ovr = computeOverallRating(sports, p);
                  const fullName = `${p.firstName} ${p.surname}`;
                  return (
                    <th key={p.id} className="py-3 px-4 min-w-[180px]">
                      <div className="flex items-center justify-between gap-2 bg-emerald-50/60 border border-emerald-100 rounded-xl p-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#042C1F] text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {getInitials(fullName)}
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onViewPlayer(p)}
                              className="text-xs font-bold text-slate-900 hover:text-emerald-700 truncate block cursor-pointer"
                            >
                              {fullName}
                            </button>
                            <span className="text-[11px] font-bold text-emerald-700">
                              OVR {ovr}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveCompare(p.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-white cursor-pointer"
                          title="Remove"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4 font-semibold text-slate-600">
                    {row.label}
                  </td>
                  {comparedPlayers.map((p) => {
                    const s = latestSportsByPlayer.get(p.id);
                    const m = latestMedicalByPlayer.get(p.id);
                    return (
                      <td key={p.id} className="py-2.5 px-4 font-medium text-slate-900">
                        {row.get(p, s, m)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
