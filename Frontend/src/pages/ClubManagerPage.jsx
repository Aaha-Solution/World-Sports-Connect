import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Globe,
  LogOut,
  Users,
  HeartPulse,
  Trophy,
  Search,
  Eye,
  Building2,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { fetchPlayers } from '../api/playerApi';
import { fetchMedicalCampaigns } from '../api/medicalApi';
import { fetchSportsCampaigns } from '../api/sportsApi';
import PlayerProfileModal from '../components/PlayerProfileModal';
import Pagination from '../components/Pagination';
import { formatDisplayDate } from '../utils/dateFormat';

export default function ClubManagerPage() {
  const navigate = useNavigate();
  const [authUser] = useState(() => {
    try {
      const saved = localStorage.getItem('talentflow_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [players, setPlayers] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [sportsRecords, setSportsRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    if (
      !authUser ||
      authUser.role !== 'clubmanager' ||
      !localStorage.getItem('talentflow_token')
    ) {
      navigate('/', { replace: true });
      return;
    }

    setLoading(true);
    Promise.all([fetchPlayers(), fetchMedicalCampaigns(), fetchSportsCampaigns()])
      .then(([playerData, medicalData, sportsData]) => {
        setPlayers(playerData.players || []);
        setMedicalRecords(medicalData.records || []);
        setSportsRecords(sportsData.records || []);
        setError('');
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to load scouting data.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [authUser, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('talentflow_token');
    localStorage.removeItem('talentflow_user');
    navigate('/', { replace: true });
  };

  if (!authUser || authUser.role !== 'clubmanager') {
    return null;
  }

  const latestMedicalByPlayer = new Map();
  medicalRecords.forEach((rec) => {
    const existing = latestMedicalByPlayer.get(rec.playerId);
    if (!existing || new Date(rec.updatedAt || rec.createdAt) > new Date(existing.updatedAt || existing.createdAt)) {
      latestMedicalByPlayer.set(rec.playerId, rec);
    }
  });

  const latestSportsByPlayer = new Map();
  sportsRecords.forEach((rec) => {
    const existing = latestSportsByPlayer.get(rec.playerId);
    if (!existing || new Date(rec.updatedAt || rec.createdAt) > new Date(existing.updatedAt || existing.createdAt)) {
      latestSportsByPlayer.set(rec.playerId, rec);
    }
  });

  const filteredPlayers = players.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const sports = latestSportsByPlayer.get(p.id);
    return (
      p.surnameFirstNameDobKey?.toLowerCase().includes(q) ||
      p.idNo?.toLowerCase().includes(q) ||
      p.countryOfBirth?.toLowerCase().includes(q) ||
      p.cityOfBirth?.toLowerCase().includes(q) ||
      sports?.position?.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredPlayers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedPlayers = filteredPlayers.slice((safePage - 1) * pageSize, safePage * pageSize);

  const selectedMedical = selectedPlayer ? latestMedicalByPlayer.get(selectedPlayer.id) || null : null;
  const selectedSports = selectedPlayer ? latestSportsByPlayer.get(selectedPlayer.id) || null : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        <div className="max-w-[1320px] mx-auto px-6 h-[72px] flex items-center justify-between gap-4">
          <Link to="/club-manager" className="flex items-center gap-3 select-none">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0B6B46] to-[#044E36] flex items-center justify-center text-white shadow-sm shrink-0">
              <Globe className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-bold tracking-tight text-slate-900">
                World Sports Connect
              </div>
              <div className="text-[10px] font-semibold tracking-[0.18em] text-[#0B6B46] uppercase">
                Club Manager Portal
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-[#0B6B46] text-xs font-semibold px-3.5 py-2 rounded-xl">
              <Building2 className="w-4 h-4" />
              <span>{authUser.fullName}</span>
              <span className="ml-1 px-2 py-0.5 rounded-full bg-[#0C5F42] text-white text-[10px] uppercase tracking-wide">
                Club Manager
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-sm font-semibold px-4 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-8 space-y-6">
        {/* Welcome Hero Banner */}
        <section className="rounded-3xl bg-gradient-to-br from-[#044E36] via-[#065F46] to-[#033F2C] text-white p-7 md:p-9 shadow-lg relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-400/20 border border-amber-300/30 text-amber-200 text-xs font-semibold px-3 py-1 rounded-full mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Club Manager Access</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Welcome back, {authUser.fullName}
              </h1>
              <p className="mt-2 text-sm md:text-[15px] text-emerald-100/90 max-w-2xl leading-relaxed">
                Explore verified scouted football players, review complete medical and sports campaign evaluations, and export official player dossiers as PDF.
              </p>
              {(authUser.clubOrOrganization || authUser.country) && (
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-emerald-100/90">
                  {authUser.clubOrOrganization && (
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-amber-300" />
                      {authUser.clubOrOrganization}
                    </span>
                  )}
                  {authUser.country && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-300" />
                      {authUser.country}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 shrink-0">
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-3.5 text-center min-w-[100px]">
                <Users className="w-5 h-5 text-amber-300 mx-auto mb-1" />
                <div className="text-2xl font-extrabold">{players.length}</div>
                <div className="text-[11px] font-medium text-emerald-100/80">Players</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-3.5 text-center min-w-[100px]">
                <HeartPulse className="w-5 h-5 text-emerald-300 mx-auto mb-1" />
                <div className="text-2xl font-extrabold">{medicalRecords.length}</div>
                <div className="text-[11px] font-medium text-emerald-100/80">Medical</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-3.5 text-center min-w-[100px]">
                <Trophy className="w-5 h-5 text-amber-300 mx-auto mb-1" />
                <div className="text-2xl font-extrabold">{sportsRecords.length}</div>
                <div className="text-[11px] font-medium text-emerald-100/80">Sports</div>
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* Scouted Players Table */}
        <section className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-base font-bold text-slate-950">Scouted Players</h2>
              <span className="text-xs font-semibold text-[#0B6B46] bg-emerald-50 px-2.5 py-1 rounded-full">
                {filteredPlayers.length} Players
              </span>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search player, ID, country, position..."
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              />
            </div>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading scouted players...
            </div>
          ) : filteredPlayers.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No players found matching your search.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-black">
                    <th className="px-5 py-3.5">ID No.</th>
                    <th className="px-5 py-3.5">Candidate</th>
                    <th className="px-5 py-3.5">Date of Birth</th>
                    <th className="px-5 py-3.5">Country / City</th>
                    <th className="px-5 py-3.5">Position</th>
                    <th className="px-5 py-3.5">Medical</th>
                    <th className="px-5 py-3.5">Sports</th>
                    <th className="px-5 py-3.5 text-right">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {paginatedPlayers.map((player) => {
                    const med = latestMedicalByPlayer.get(player.id);
                    const spt = latestSportsByPlayer.get(player.id);
                    return (
                      <tr key={player.id} className="hover:bg-emerald-50/30 transition-colors">
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-600 whitespace-nowrap">
                          {player.idNo}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                          {player.surnameFirstNameDobKey}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                          {player.dateOfBirth ? formatDisplayDate(player.dateOfBirth) : '—'}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                          {[player.countryOfBirth, player.cityOfBirth].filter(Boolean).join(', ') || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-slate-700 whitespace-nowrap">
                          {spt?.position || '—'}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          {med ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-[#0B6B46] border border-emerald-200">
                              Completed
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          {spt ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                              Completed
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500">
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedPlayer(player)}
                            title="View full player profile"
                            aria-label={`View ${player.surnameFirstNameDobKey}`}
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-50 hover:bg-[#0C5F42] text-[#0B6B46] hover:text-white transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            currentPage={safePage}
            totalItems={filteredPlayers.length}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </section>
      </main>

      <PlayerProfileModal
        player={selectedPlayer}
        medical={selectedMedical}
        medicalHistory={
          selectedPlayer ? medicalRecords.filter((m) => m.playerId === selectedPlayer.id) : []
        }
        sports={selectedSports}
        sportsHistory={
          selectedPlayer ? sportsRecords.filter((s) => s.playerId === selectedPlayer.id) : []
        }
        onClose={() => setSelectedPlayer(null)}
      />
    </div>
  );
}
