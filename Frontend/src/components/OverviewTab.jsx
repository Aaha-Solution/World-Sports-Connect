import { useState } from 'react';
import { Users, ShieldCheck, Globe, Plus, Eye } from 'lucide-react';
import PlayerProfileModal from './PlayerProfileModal';
import Pagination from './Pagination';
import { formatDisplayDate } from '../utils/dateFormat';

export default function OverviewTab({
  players,
  adminProfiles,
  medicalRecords = [],
  sportsRecords = [],
  loading,
  onAddPlayer,
  onOpenMedical,
  onOpenSports,
}) {
  const [viewingPlayer, setViewingPlayer] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const safePage = Math.min(page, Math.max(1, Math.ceil(players.length / pageSize)));
  const paginatedPlayers = players.slice((safePage - 1) * pageSize, safePage * pageSize);

  const viewingMedical = viewingPlayer
    ? medicalRecords.find((m) => m.playerId === viewingPlayer.id) || null
    : null;
  const viewingSports = viewingPlayer
    ? sportsRecords.find((s) => s.playerId === viewingPlayer.id) || null
    : null;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Player Profiles</span>
            <Users className="w-4 h-4 text-[#0B6B46]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-950">{players.length}</div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Administrators</span>
            <ShieldCheck className="w-4 h-4 text-[#0B6B46]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-950">{adminProfiles.length}</div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase tracking-wider">
            <span>Countries</span>
            <Globe className="w-4 h-4 text-[#0B6B46]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-950">
            {new Set(players.map((p) => p.countryOfBirth).filter(Boolean)).size}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <h2 className="text-base font-bold text-slate-950">Player Profiles</h2>
          <button
            type="button"
            onClick={onAddPlayer}
            aria-label="Add Player"
            className="inline-flex items-center justify-center w-9 h-9 bg-[#0C5F42] hover:bg-[#094D35] text-white rounded-xl shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading players...</div>
        ) : players.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No players yet. Click <span className="font-semibold text-[#0B6B46]">+</span> to create a player.
          </div>
        ) : (
          <div className="w-full">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[10px] font-bold uppercase tracking-wider text-black">
                  <th className="px-3 py-3">Condensed Key</th>
                  <th className="px-3 py-3">Surname</th>
                  <th className="px-3 py-3">First Name</th>
                  <th className="px-3 py-3">Date of Birth</th>
                  <th className="px-3 py-3">Country</th>
                  <th className="px-3 py-3">Sex</th>
                  <th className="px-3 py-3">Height</th>
                  <th className="px-3 py-3">Email</th>
                  <th className="px-3 py-3">ID No.</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {paginatedPlayers.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-3 py-3 font-medium text-slate-900">
                      {p.surnameFirstNameDobKey}
                    </td>
                    <td className="px-3 py-3">{p.surname}</td>
                    <td className="px-3 py-3">{p.firstName}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {formatDisplayDate(p.dateOfBirth)}
                    </td>
                    <td className="px-3 py-3">{p.countryOfBirth || '—'}</td>
                    <td className="px-3 py-3">{p.sex || '—'}</td>
                    <td className="px-3 py-3">{p.height || '—'}</td>
                    <td className="px-3 py-3">{p.emailAddress || '—'}</td>
                    <td className="px-3 py-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                      {p.idNo}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setViewingPlayer(p)}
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
              totalItems={players.length}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}
      </div>

      <PlayerProfileModal
        player={viewingPlayer}
        medical={viewingMedical}
        medicalHistory={
          viewingPlayer ? medicalRecords.filter((m) => m.playerId === viewingPlayer.id) : []
        }
        sports={viewingSports}
        sportsHistory={
          viewingPlayer ? sportsRecords.filter((s) => s.playerId === viewingPlayer.id) : []
        }
        onClose={() => setViewingPlayer(null)}
        onOpenMedical={onOpenMedical}
        onOpenSports={onOpenSports}
      />
    </>
  );
}
