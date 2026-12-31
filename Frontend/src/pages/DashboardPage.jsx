import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LogOut,
  User,
  ArrowLeft,
  Users,
  ShieldCheck,
  LayoutDashboard,
  HeartPulse,
  ClipboardList,
  Globe,
  Trophy,
  Target,
  ImagePlus,
} from 'lucide-react';
import { fetchUsers } from '../api/authApi';
import { fetchPlayers } from '../api/playerApi';
import { fetchMedicalCampaigns } from '../api/medicalApi';
import { fetchSportsCampaigns } from '../api/sportsApi';
import { fetchMedia } from '../api/mediaApi';
import OverviewTab from '../components/OverviewTab';
import AllPlayersTab from '../components/AllPlayersTab';
import PlayersTab from '../components/PlayersTab';
import MedicalCampaignTab from '../components/MedicalCampaignTab';
import SportsCampaignTab from '../components/SportsCampaignTab';
import TechnicalProfileTab from '../components/TechnicalProfileTab';
import MediaUploadsTab from '../components/MediaUploadsTab';
import AdministratorsTab from '../components/AdministratorsTab';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [authUser] = useState(() => {
    try {
      const saved = localStorage.getItem('talentflow_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [players, setPlayers] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [sportsRecords, setSportsRecords] = useState([]);
  const [mediaRecords, setMediaRecords] = useState([]);
  const [medicalSelectedPlayerId, setMedicalSelectedPlayerId] = useState('');
  const [sportsSelectedPlayerId, setSportsSelectedPlayerId] = useState('');
  const [campaignCountry, setCampaignCountry] = useState('Senegal');
  const [campaignDate, setCampaignDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTabData = (tab = activeTab) => {
    setLoading(true);
    let request;

    if (tab === 'administrators') {
      request = fetchUsers().then((userData) => {
        setUsers(userData.users || []);
      });
    } else if (tab === 'media') {
      request = Promise.all([fetchPlayers(), fetchMedia()]).then(([playerData, mediaData]) => {
        setPlayers(playerData.players || []);
        setMediaRecords(mediaData.records || []);
      });
    } else if (
      tab === 'medical' ||
      tab === 'sports' ||
      tab === 'all-players' ||
      tab === 'players' ||
      tab === 'technical'
    ) {
      request = Promise.all([
        fetchPlayers(),
        fetchMedicalCampaigns(),
        fetchSportsCampaigns(),
      ]).then(([playerData, medicalData, sportsData]) => {
        setPlayers(playerData.players || []);
        setMedicalRecords(medicalData.records || []);
        setSportsRecords(sportsData.records || []);
      });
    } else {
      request = Promise.all([
        fetchUsers(),
        fetchPlayers(),
        fetchMedicalCampaigns(),
        fetchSportsCampaigns(),
      ]).then(([userData, playerData, medicalData, sportsData]) => {
        setUsers(userData.users || []);
        setPlayers(playerData.players || []);
        setMedicalRecords(medicalData.records || []);
        setSportsRecords(sportsData.records || []);
      });
    }

    request
      .then(() => setError(''))
      .catch((err) => {
        setError(err.response?.data?.message || 'Unable to load dashboard data from backend.');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (
      !authUser ||
      authUser.role !== 'admin' ||
      !localStorage.getItem('talentflow_token')
    ) {
      navigate('/', { replace: true });
      return;
    }
    loadTabData(activeTab);
  }, [authUser, activeTab, navigate]);

  const handleLogout = () => {
    localStorage.removeItem('talentflow_token');
    localStorage.removeItem('talentflow_user');
    navigate('/', { replace: true });
  };

  if (!authUser) {
    return null;
  }

  const adminProfiles = users.filter((u) => u.role === 'admin');

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'all-players', label: 'All Players', icon: ClipboardList },
    { id: 'players', label: 'Base_Identifications', icon: Users },
    { id: 'medical', label: 'Campagne_en_Cours_Medical', icon: HeartPulse },
    { id: 'sports', label: 'Campagne_en_Cours_Sportive', icon: Trophy },
    { id: 'technical', label: 'Technical Profile', icon: Target },
    { id: 'media', label: 'Media Uploads', icon: ImagePlus },
    { id: 'administrators', label: 'Administrators', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen flex bg-[#F8FAF9] text-slate-900">
      {/* Sidebar */}
      <aside className="hidden md:flex md:w-72 flex-col bg-gradient-to-b from-[#044E36] via-[#065F46] to-[#033F2C] text-white shrink-0 shadow-xl">
        <div className="h-[72px] px-5 flex items-center border-b border-white/10">
          <Link to="/" className="focus:outline-none flex items-center gap-3 select-none">
            <div className="w-9 h-9 rounded-full bg-amber-400 flex items-center justify-center text-slate-950 shadow-sm shrink-0">
              <Globe className="w-5 h-5 stroke-[1.75]" />
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-bold tracking-tight text-white">
                World Sports Connect
              </div>
              <div className="text-[10px] font-semibold tracking-[0.18em] text-emerald-200/80 uppercase">
                TALENTFLOW
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-emerald-200/70">
            Dashboard
          </div>
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-left transition-all cursor-pointer ${active
                  ? 'bg-[#FBBF24] text-slate-950 shadow-md'
                  : 'text-emerald-100/90 hover:bg-white/10 hover:text-white'
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="break-words min-w-0">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-[72px] bg-[#F8FAF9]/90 backdrop-blur-md border-b border-slate-200/70 px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[#0C5F42] hover:bg-[#094D35] px-3.5 py-2 rounded-xl shadow-sm transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-950">
              {activeTab === 'overview'
                ? 'Football Scouting Dashboard'
                : activeTab === 'players'
                  ? 'Base_Identifications'
                  : activeTab === 'all-players'
                    ? 'All Players'
                    : activeTab === 'medical'
                      ? 'Campagne_en_Cours_Medical'
                      : activeTab === 'sports'
                        ? 'Campagne_en_Cours_Sportive'
                        : activeTab === 'technical'
                          ? 'Technical Profile'
                          : 'Administrators'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex md:hidden items-center gap-1.5 mr-2">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${activeTab === item.id
                    ? 'bg-[#0C5F42] text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-[#0B6B46] text-sm font-semibold px-3.5 py-2 rounded-xl">
              <User className="w-4 h-4" />
              <span>{authUser.fullName}</span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-3.5 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 w-full">
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewTab
              players={players}
              adminProfiles={adminProfiles}
              medicalRecords={medicalRecords}
              sportsRecords={sportsRecords}
              loading={loading}
              onAddPlayer={() => setActiveTab('players')}
              onOpenMedical={(playerId) => {
                setMedicalSelectedPlayerId(playerId);
                setActiveTab('medical');
              }}
              onOpenSports={(playerId) => {
                setSportsSelectedPlayerId(playerId);
                setActiveTab('sports');
              }}
            />
          )}

          {activeTab === 'all-players' && (
            <AllPlayersTab
              players={players}
              medicalRecords={medicalRecords}
              sportsRecords={sportsRecords}
              loading={loading}
              onOpenMedical={(playerId) => {
                setMedicalSelectedPlayerId(playerId);
                setActiveTab('medical');
              }}
              onOpenSports={(playerId) => {
                setSportsSelectedPlayerId(playerId);
                setActiveTab('sports');
              }}
            />
          )}

          {activeTab === 'players' && (
            <PlayersTab
              players={players}
              medicalRecords={medicalRecords}
              sportsRecords={sportsRecords}
              loading={loading}
              campaignCountry={campaignCountry}
              setCampaignCountry={setCampaignCountry}
              campaignDate={campaignDate}
              setCampaignDate={setCampaignDate}
              onPlayerCreated={(playerId) => {
                setMedicalSelectedPlayerId(playerId);
                setActiveTab('medical');
              }}
              onOpenMedical={(playerId) => {
                setMedicalSelectedPlayerId(playerId);
                setActiveTab('medical');
              }}
              onOpenSports={(playerId) => {
                setSportsSelectedPlayerId(playerId);
                setActiveTab('sports');
              }}
              onRefresh={() => loadTabData(activeTab)}
            />
          )}

          {activeTab === 'medical' && (
            <MedicalCampaignTab
              players={players}
              records={medicalRecords}
              sportsRecords={sportsRecords}
              loading={loading}
              selectedPlayerId={medicalSelectedPlayerId}
              onSelectPlayerId={setMedicalSelectedPlayerId}
              defaultCampaignCountry={campaignCountry}
              defaultCampaignDate={campaignDate}
              onMedicalSaved={(playerId) => {
                setSportsSelectedPlayerId(playerId);
                setActiveTab('sports');
              }}
              onOpenSports={(playerId) => {
                setSportsSelectedPlayerId(playerId);
                setActiveTab('sports');
              }}
              onRefresh={() => loadTabData(activeTab)}
            />
          )}

          {activeTab === 'sports' && (
            <SportsCampaignTab
              players={players}
              records={sportsRecords}
              medicalRecords={medicalRecords}
              loading={loading}
              selectedPlayerId={sportsSelectedPlayerId}
              onSelectPlayerId={setSportsSelectedPlayerId}
              defaultCampaignCountry={campaignCountry}
              defaultCampaignDate={campaignDate}
              onOpenMedical={(playerId) => {
                setMedicalSelectedPlayerId(playerId);
                setActiveTab('medical');
              }}
              onRefresh={() => loadTabData(activeTab)}
            />
          )}

          {activeTab === 'technical' && (
            <TechnicalProfileTab
              records={sportsRecords}
              players={players}
              medicalRecords={medicalRecords}
              loading={loading}
              onOpenMedical={(playerId) => {
                setMedicalSelectedPlayerId(playerId);
                setActiveTab('medical');
              }}
              onOpenSports={(playerId) => {
                setSportsSelectedPlayerId(playerId);
                setActiveTab('sports');
              }}
            />
          )}

          {activeTab === 'media' && (
            <MediaUploadsTab
              players={players}
              records={mediaRecords}
              loading={loading}
              onRefresh={() => loadTabData(activeTab)}
            />
          )}

          {activeTab === 'administrators' && (
            <AdministratorsTab
              adminProfiles={adminProfiles}
              loading={loading}
              onRefresh={() => loadTabData(activeTab)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
