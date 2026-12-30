import { useState } from 'react';
import { Search, Eye } from 'lucide-react';
import PlayerProfileModal from './PlayerProfileModal';
import Pagination from './Pagination';

export default function TechnicalProfileTab({
  records = [],
  players = [],
  medicalRecords = [],
  loading,
  onOpenMedical,
  onOpenSports,
}) {
  const [query, setQuery] = useState('');
  const [viewingRecord, setViewingRecord] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const q = query.trim().toLowerCase();
  const filtered = q
    ? records.filter((r) =>
        [
          r.surnameFirstNameDobKey,
          r.idNo,
          r.position,
          r.preferredFoot,
          r.corner,
        ]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
      )
    : records;

  const safePage = Math.min(page, Math.max(1, Math.ceil(filtered.length / pageSize)));
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const viewingPlayer = viewingRecord
    ? players.find((p) => p.id === viewingRecord.playerId) || {
        id: viewingRecord.playerId,
        idNo: viewingRecord.idNo,
        surnameFirstNameDobKey: viewingRecord.surnameFirstNameDobKey,
        surname: viewingRecord.surnameFirstNameDobKey,
        firstName: '',
        dateOfBirth: viewingRecord.dateOfBirth,
        countryOfBirth: viewingRecord.countryOfBirth,
        sex: viewingRecord.sex,
        height: viewingRecord.height,
        campaignCountry: viewingRecord.campaignCountry,
        campaignDate: viewingRecord.campaignDate,
      }
    : null;

  const viewingMedical = viewingRecord
    ? medicalRecords.find((m) => m.playerId === viewingRecord.playerId) || null
    : null;

  return (
    <>
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-slate-950">Technical Profile</h2>
            <span className="text-xs font-semibold text-[#0B6B46] bg-emerald-50 px-2.5 py-1 rounded-full">
              {records.length} Records
            </span>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search player, position, foot..."
              className="w-full pl-9 pr-3.5 py-2 text-xs bg-[#F8FAF9] border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading technical profiles...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            {records.length === 0
              ? 'No technical profile records yet. Add data in Campagne_en_Cours_Sportive.'
              : 'No technical profiles match your search.'}
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-amber-50/70 border-b border-slate-200/70 text-[10px] font-bold uppercase tracking-wider text-black">
                  <th className="px-3 py-3 whitespace-nowrap">ID No.</th>
                  <th className="px-3 py-3 whitespace-nowrap">Candidate</th>
                  <th className="px-3 py-3 whitespace-nowrap">Position</th>
                  <th className="px-3 py-3 whitespace-nowrap">Preferred Foot</th>
                  <th className="px-3 py-3 whitespace-nowrap">Explosiveness</th>
                  <th className="px-3 py-3 whitespace-nowrap">Shooting Acc.</th>
                  <th className="px-3 py-3 whitespace-nowrap">Heading Acc.</th>
                  <th className="px-3 py-3 whitespace-nowrap">Ball Control</th>
                  <th className="px-3 py-3 whitespace-nowrap">Team Spirit</th>
                  <th className="px-3 py-3 whitespace-nowrap">Penalty</th>
                  <th className="px-3 py-3 whitespace-nowrap">Ball Recovery</th>
                  <th className="px-3 py-3 whitespace-nowrap">Corner</th>
                  <th className="px-3 py-3 whitespace-nowrap">Juggling</th>
                  <th className="px-3 py-3 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {paginated.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                      {r.idNo}
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-900 whitespace-nowrap">
                      {r.surnameFirstNameDobKey}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.position || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.preferredFoot || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.explosiveness || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.shootingAccuracy || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.headingAccuracy || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.ballControl || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.teamSpirit || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.penalty || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.ballRecovery || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.corner || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.juggling || '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => setViewingRecord(r)}
                        title="View full player details"
                        aria-label="View full player details"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#0C5F42] text-slate-700 hover:text-white transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination
              currentPage={safePage}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}
      </div>

      <PlayerProfileModal
        player={viewingPlayer}
        medical={
          viewingRecord
            ? medicalRecords.find(
                (m) =>
                  m.playerId === viewingRecord.playerId &&
                  (m.campaignCountry || null) === (viewingRecord.campaignCountry || null) &&
                  (m.campaignDate || null) === (viewingRecord.campaignDate || null)
              ) || null
            : null
        }
        medicalHistory={
          viewingRecord
            ? medicalRecords.filter(
                (m) =>
                  m.playerId === viewingRecord.playerId &&
                  (m.campaignCountry || null) === (viewingRecord.campaignCountry || null) &&
                  (m.campaignDate || null) === (viewingRecord.campaignDate || null)
              )
            : []
        }
        sports={viewingRecord}
        sportsHistory={viewingRecord ? [viewingRecord] : []}
        campaignHistory={
          viewingRecord
            ? [
                {
                  id: viewingRecord.id,
                  campaignCountry: viewingRecord.campaignCountry,
                  campaignDate: viewingRecord.campaignDate,
                },
              ]
            : []
        }
        onClose={() => setViewingRecord(null)}
        onOpenMedical={onOpenMedical}
        onOpenSports={onOpenSports}
      />
    </>
  );
}
