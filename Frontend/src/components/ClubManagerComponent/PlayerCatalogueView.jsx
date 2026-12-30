import { Bookmark, Eye, Scale, Users } from 'lucide-react';
import Pagination from '../Pagination';
import { formatDisplayDate } from '../../utils/dateFormat';
import { calculateAge, computeOverallRating, getShortPosition } from '../../utils/clubUtils';

export default function PlayerCatalogueView({
  players,
  latestMedicalByPlayer,
  latestSportsByPlayer,
  shortlistedIds,
  compareIds,
  onToggleShortlist,
  onToggleCompare,
  onViewPlayer,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  search,
  onSearchChange,
}) {
  const totalPages = Math.max(1, Math.ceil(players.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = players.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Scouted Player Catalogue
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {players.length} matching players • Bookmark to shortlist or select up to 3 to compare
          </p>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filter by name, ID, country, position..."
          className="sm:w-72 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
        />
      </div>

      {paginated.length === 0 ? (
        <div className="p-12 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <div className="text-sm font-semibold text-slate-700">No players found</div>
          <p className="text-xs text-slate-500 mt-1">
            Try adjusting your search query.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Player</th>
                  <th className="py-3 px-4">OVR</th>
                  <th className="py-3 px-4">Pos</th>
                  <th className="py-3 px-4">Age / DOB</th>
                  <th className="py-3 px-4">Country</th>
                  <th className="py-3 px-4">Medical</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {paginated.map((p) => {
                  const med = latestMedicalByPlayer.get(p.id);
                  const sports = latestSportsByPlayer.get(p.id);
                  const ovr = computeOverallRating(sports, p);
                  const age = calculateAge(p.dateOfBirth);
                  const isShortlisted = shortlistedIds.has(p.id);
                  const isCompared = compareIds.includes(p.id);

                  return (
                    <tr key={p.id} className="hover:bg-emerald-50/25 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">
                          {p.firstName} {p.surname}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {p.idNo}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold text-xs">
                          {ovr}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold text-slate-700">
                        {getShortPosition(sports?.position)}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {age !== null ? `${age} yrs` : '—'}{' '}
                        <span className="text-slate-400">
                          ({formatDisplayDate(p.dateOfBirth) || '—'})
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">
                        {p.countryOfBirth || p.campaignCountry || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${med
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                            }`}
                        >
                          {med ? 'Cleared' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleShortlist(p)}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${isShortlisted
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                              }`}
                            title={isShortlisted ? 'Remove from shortlist' : 'Shortlist'}
                          >
                            <Bookmark
                              className={`w-3.5 h-3.5 ${isShortlisted ? 'fill-emerald-600' : ''
                                }`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleCompare(p)}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${isCompared
                                ? 'bg-amber-50 border-amber-300 text-amber-700'
                                : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                              }`}
                            title={isCompared ? 'Remove from compare' : 'Add to compare'}
                          >
                            <Scale className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onViewPlayer(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#042C1F] hover:bg-[#064E3B] text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Profile</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-slate-100">
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={players.length}
              pageSize={pageSize}
              onPageChange={onPageChange}
              onPageSizeChange={onPageSizeChange}
            />
          </div>
        </>
      )}
    </section>
  );
}
