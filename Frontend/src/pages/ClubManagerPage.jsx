import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchPlayers } from '../api/playerApi';
import { fetchMedicalCampaigns } from '../api/medicalApi';
import { fetchSportsCampaigns } from '../api/sportsApi';
import {
  fetchClubShortlists,
  toggleClubShortlist,
  fetchClubActivities,
  logClubActivity,
} from '../api/clubManagerApi';
import PlayerProfileModal from '../components/PlayerProfileModal';
import ClubSidebar from '../components/ClubManagerComponent/ClubSidebar';
import ClubTopBar from '../components/ClubManagerComponent/ClubTopBar';
import ClubDashboardOverview from '../components/ClubManagerComponent/ClubDashboardOverview';
import PlayerCatalogueView from '../components/ClubManagerComponent/PlayerCatalogueView';
import ShortlistView from '../components/ClubManagerComponent/ShortlistView';
import ComparePlayersView from '../components/ClubManagerComponent/ComparePlayersView';
import {
  VideoLibraryView,
  ScoutingReportsView,
  RequestsContactsView,
  ClubSettingsView,
} from '../components/ClubManagerComponent/ClubSecondaryViews';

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

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [players, setPlayers] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [sportsRecords, setSportsRecords] = useState([]);
  const [shortlistedIds, setShortlistedIds] = useState(() => new Set());
  const [activities, setActivities] = useState([]);
  const [compareIds, setCompareIds] = useState([]);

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
    Promise.all([
      fetchPlayers(),
      fetchMedicalCampaigns(),
      fetchSportsCampaigns(),
      fetchClubShortlists(authUser.id).catch(() => ({ shortlists: [] })),
      fetchClubActivities(authUser.id).catch(() => ({ activities: [] })),
    ])
      .then(([playerData, medicalData, sportsData, shortlistData, activityData]) => {
        setPlayers(playerData.players || []);
        setMedicalRecords(medicalData.records || []);
        setSportsRecords(sportsData.records || []);
        setShortlistedIds(
          new Set((shortlistData.shortlists || []).map((s) => s.playerId))
        );
        setActivities(activityData.activities || []);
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

  const latestMedicalByPlayer = useMemo(() => {
    const map = new Map();
    medicalRecords.forEach((rec) => {
      if (!map.has(rec.playerId)) map.set(rec.playerId, rec);
    });
    return map;
  }, [medicalRecords]);

  const latestSportsByPlayer = useMemo(() => {
    const map = new Map();
    sportsRecords.forEach((rec) => {
      if (!map.has(rec.playerId)) map.set(rec.playerId, rec);
    });
    return map;
  }, [sportsRecords]);

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return players;
    return players.filter((p) => {
      const sports = latestSportsByPlayer.get(p.id);
      return (
        p.surname?.toLowerCase().includes(q) ||
        p.firstName?.toLowerCase().includes(q) ||
        p.surnameFirstNameDobKey?.toLowerCase().includes(q) ||
        p.idNo?.toLowerCase().includes(q) ||
        p.countryOfBirth?.toLowerCase().includes(q) ||
        p.cityOfBirth?.toLowerCase().includes(q) ||
        p.campaignCountry?.toLowerCase().includes(q) ||
        sports?.position?.toLowerCase().includes(q)
      );
    });
  }, [players, search, latestSportsByPlayer]);

  if (!authUser || authUser.role !== 'clubmanager') {
    return null;
  }

  const clubName = authUser.clubOrOrganization || authUser.fullName || 'FC Horizon Europe';

  const refreshActivities = async () => {
    try {
      const data = await fetchClubActivities(authUser.id);
      setActivities(data.activities || []);
    } catch {
      // non-blocking
    }
  };

  const handleToggleShortlist = async (player) => {
    const playerName = `${player.firstName} ${player.surname}`.trim();
    setShortlistedIds((prev) => {
      const next = new Set(prev);
      if (next.has(player.id)) next.delete(player.id);
      else next.add(player.id);
      return next;
    });

    try {
      await toggleClubShortlist({
        userId: authUser.id,
        playerId: player.id,
        playerName,
      });
      refreshActivities();
    } catch {
      setShortlistedIds((prev) => {
        const next = new Set(prev);
        if (next.has(player.id)) next.delete(player.id);
        else next.add(player.id);
        return next;
      });
    }
  };

  const handleToggleCompare = (player) => {
    setCompareIds((prev) => {
      if (prev.includes(player.id)) {
        return prev.filter((id) => id !== player.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), player.id];
      }
      const next = [...prev, player.id];
      logClubActivity({
        userId: authUser.id,
        type: 'compare',
        description: `Added ${player.firstName} ${player.surname} to comparison (${next.length} players)`,
        playerId: player.id,
      })
        .then(refreshActivities)
        .catch(() => {});
      return next;
    });
  };

  const handleViewPlayer = (player) => {
    setSelectedPlayer(player);
    logClubActivity({
      userId: authUser.id,
      type: 'view',
      description: `Viewed profile: ${player.firstName} ${player.surname}`,
      playerId: player.id,
    })
      .then(refreshActivities)
      .catch(() => {});
  };

  const handleSearchSubmit = () => {
    if (!search.trim()) return;
    setActiveTab('catalogue');
    setPage(1);
    logClubActivity({
      userId: authUser.id,
      type: 'search',
      description: `Searched for "${search.trim()}"`,
    })
      .then(refreshActivities)
      .catch(() => {});
  };

  const shortlistedPlayers = players.filter((p) => shortlistedIds.has(p.id));
  const comparedPlayers = players.filter((p) => compareIds.includes(p.id));

  const selectedMedical = selectedPlayer
    ? latestMedicalByPlayer.get(selectedPlayer.id) || null
    : null;
  const selectedSports = selectedPlayer
    ? latestSportsByPlayer.get(selectedPlayer.id) || null
    : null;

  return (
    <div className="min-h-screen flex bg-[#F4F7F5] text-slate-900">
      <ClubSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        clubName={clubName}
        shortlistCount={shortlistedIds.size}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <ClubTopBar
          activeTab={activeTab}
          clubName={clubName}
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          onSearchSubmit={handleSearchSubmit}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectTab={setActiveTab}
        />

        <main className="flex-1 p-5 lg:p-7 max-w-[1440px] w-full mx-auto">
          {error && (
            <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-sm text-slate-500 shadow-xs">
              Loading Club Manager Portal...
            </div>
          ) : activeTab === 'dashboard' ? (
            <ClubDashboardOverview
              players={filteredPlayers}
              latestSportsByPlayer={latestSportsByPlayer}
              shortlistedIds={shortlistedIds}
              onToggleShortlist={handleToggleShortlist}
              onViewPlayer={handleViewPlayer}
              onNavigateTab={setActiveTab}
              activities={activities}
              compareCount={compareIds.length}
            />
          ) : activeTab === 'catalogue' ? (
            <PlayerCatalogueView
              players={filteredPlayers}
              latestMedicalByPlayer={latestMedicalByPlayer}
              latestSportsByPlayer={latestSportsByPlayer}
              shortlistedIds={shortlistedIds}
              compareIds={compareIds}
              onToggleShortlist={handleToggleShortlist}
              onToggleCompare={handleToggleCompare}
              onViewPlayer={handleViewPlayer}
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
              search={search}
              onSearchChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
            />
          ) : activeTab === 'shortlist' ? (
            <ShortlistView
              players={shortlistedPlayers}
              latestSportsByPlayer={latestSportsByPlayer}
              compareIds={compareIds}
              onToggleShortlist={handleToggleShortlist}
              onToggleCompare={handleToggleCompare}
              onViewPlayer={handleViewPlayer}
              onBrowseCatalogue={() => setActiveTab('catalogue')}
            />
          ) : activeTab === 'compare' ? (
            <ComparePlayersView
              comparedPlayers={comparedPlayers}
              latestMedicalByPlayer={latestMedicalByPlayer}
              latestSportsByPlayer={latestSportsByPlayer}
              onRemoveCompare={(id) =>
                setCompareIds((prev) => prev.filter((item) => item !== id))
              }
              onViewPlayer={handleViewPlayer}
              onBrowseCatalogue={() => setActiveTab('catalogue')}
            />
          ) : activeTab === 'videos' ? (
            <VideoLibraryView
              players={filteredPlayers}
              onViewPlayer={handleViewPlayer}
            />
          ) : activeTab === 'reports' ? (
            <ScoutingReportsView activities={activities} />
          ) : activeTab === 'requests' ? (
            <RequestsContactsView authUser={authUser} />
          ) : (
            <ClubSettingsView authUser={authUser} />
          )}
        </main>
      </div>

      {selectedPlayer && (
        <PlayerProfileModal
          player={selectedPlayer}
          medical={selectedMedical}
          sports={selectedSports}
          onClose={() => setSelectedPlayer(null)}
        />
      )}
    </div>
  );
}
