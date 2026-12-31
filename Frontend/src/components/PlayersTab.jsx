import { useState, useEffect } from 'react';
import { Plus, RotateCcw, CheckCircle2, Eye } from 'lucide-react';
import SearchableCountrySelect from './SearchableCountrySelect';
import FormattedDateInput from './FormattedDateInput';
import PlayerProfileModal from './PlayerProfileModal';
import Pagination from './Pagination';
import { formatDisplayDate } from '../utils/dateFormat';
import { createPlayer, updatePlayer } from '../api/playerApi';

function formatDobKey(surname, firstName, isoDate) {
  if (!surname && !firstName) return '';
  if (!isoDate) return `${surname.toUpperCase()} ${firstName}`.trim();
  const [yyyy, mm, dd] = isoDate.split('-');
  if (!yyyy || !mm || !dd) return `${surname.toUpperCase()} ${firstName}`.trim();
  return `${surname.toUpperCase()} ${firstName} ${dd}/${mm}/${yyyy}`.trim();
}

function generateIdNoPreview(players = []) {
  const today = new Date().toISOString().slice(0, 10);
  const prefix = `${today}-`;
  let maxNum = 0;

  for (const p of players) {
    if (p.idNo && p.idNo.startsWith(prefix)) {
      const suffix = p.idNo.slice(prefix.length);
      const num = Number.parseInt(suffix, 10);
      if (!Number.isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }

  return `${prefix}${String(maxNum + 1).padStart(4, '0')}`;
}

export default function PlayersTab({
  players,
  medicalRecords = [],
  sportsRecords = [],
  loading,
  campaignCountry,
  setCampaignCountry,
  campaignDate,
  setCampaignDate,
  onPlayerCreated,
  onOpenMedical,
  onOpenSports,
  onRefresh,
}) {
  const [actionMode, setActionMode] = useState('create');
  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [viewingPlayer, setViewingPlayer] = useState(null);

  const [playerSurname, setPlayerSurname] = useState('');
  const [playerFirstName, setPlayerFirstName] = useState('');
  const [playerDob, setPlayerDob] = useState('');
  const [playerCountry, setPlayerCountry] = useState('');
  const [playerCity, setPlayerCity] = useState('');
  const [playerSex, setPlayerSex] = useState('M');
  const [playerEmail, setPlayerEmail] = useState('');
  const [playerTelephone, setPlayerTelephone] = useState('');
  const [playerPostalAddress, setPlayerPostalAddress] = useState('');
  const [playerCreationDate, setPlayerCreationDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [playerIdNo, setPlayerIdNo] = useState(() => generateIdNoPreview(players));
  const [creatingPlayer, setCreatingPlayer] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [playerError, setPlayerError] = useState('');
  const [playerSuccess, setPlayerSuccess] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const isUpdateMode = actionMode === 'update';

  const safePage = Math.min(page, Math.max(1, Math.ceil(players.length / pageSize)));
  const paginatedPlayers = players.slice((safePage - 1) * pageSize, safePage * pageSize);

  useEffect(() => {
    if (actionMode === 'create') {
      setPlayerIdNo(generateIdNoPreview(players));
    }
  }, [players, actionMode]);

  const handleClearCampaignForm = () => {
    setActionMode('create');
    setSelectedPlayerId('');
    setPlayerSurname('');
    setPlayerFirstName('');
    setPlayerDob('');
    setPlayerCountry('');
    setPlayerCity('');
    setPlayerSex('M');
    setPlayerEmail('');
    setPlayerTelephone('');
    setPlayerPostalAddress('');
    setPlayerCreationDate(new Date().toISOString().slice(0, 10));
    setPlayerIdNo(generateIdNoPreview(players));
    setPlayerError('');
    setPlayerSuccess('');
  };

  const handleSelectCandidateForUpdate = (id) => {
    setSelectedPlayerId(id);
    setPlayerError('');
    setPlayerSuccess('');
    const found = players.find((p) => p.id === id);
    if (!found) return;
    setPlayerSurname(found.surname || '');
    setPlayerFirstName(found.firstName || '');
    setPlayerDob(found.dateOfBirth || '');
    setPlayerCountry(found.countryOfBirth || '');
    setPlayerCity(found.cityOfBirth || '');
    setPlayerSex(found.sex || 'M');
    setPlayerEmail(found.emailAddress || '');
    setPlayerTelephone(found.telephone || '');
    setPlayerPostalAddress(found.postalAddress || '');
    setPlayerCreationDate(found.creationUpdateDate || new Date().toISOString().slice(0, 10));
    setPlayerIdNo(found.idNo || '');
  };

  const executeSave = async () => {
    setPlayerError('');
    setPlayerSuccess('');
    setCreatingPlayer(true);

    try {
      const payload = {
        surnameFirstNameDobKey: formatDobKey(
          playerSurname.trim(),
          playerFirstName.trim(),
          playerDob
        ),
        surname: playerSurname.trim(),
        firstName: playerFirstName.trim(),
        dateOfBirth: playerDob || null,
        countryOfBirth: playerCountry.trim() || null,
        cityOfBirth: playerCity.trim() || null,
        sex: playerSex || null,
        emailAddress: playerEmail.trim() || null,
        telephone: playerTelephone.trim() || null,
        postalAddress: playerPostalAddress.trim() || null,
        creationUpdateDate: playerCreationDate || null,
        campaignCountry: campaignCountry || null,
        campaignDate: campaignDate || null,
        idNo: playerIdNo || null,
      };

      if (isUpdateMode && selectedPlayerId) {
        const res = await updatePlayer(selectedPlayerId, {
          campaignCountry: campaignCountry || null,
          campaignDate: campaignDate || null,
        });
        setPlayerSuccess(
          `Campaign updated for "${res.player.surnameFirstNameDobKey}" (${campaignCountry || '—'} · ${formatDisplayDate(campaignDate)}).`
        );
      } else {
        const res = await createPlayer(payload);
        setPlayerSuccess(
          `Player "${res.player.surnameFirstNameDobKey}" created (ID: ${res.player.idNo}).`
        );
        onPlayerCreated(res.player.id);
      }

      setConfirmOpen(false);
      handleClearCampaignForm();
      onRefresh();
    } catch (err) {
      setConfirmOpen(false);
      setPlayerError(
        err.response?.data?.message || 'Failed to save player. Please check your inputs.'
      );
    } finally {
      setCreatingPlayer(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isUpdateMode) {
      if (!selectedPlayerId) return;
      setConfirmOpen(true);
      return;
    }
    await executeSave();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 sm:p-6">
        {/* Campaign & Action Header */}
        <div className="mb-4 pb-4 border-b border-slate-200/80 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                {actionMode === 'update' ? 'Update Player' : 'Create New Player'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isUpdateMode
                  ? 'Select a candidate to add another campaign. Only Campaign Country and Campaign Date can be updated.'
                  : 'To add another campaign for an existing player, select Update in Actions and choose a candidate. On creation, the key is generated automatically.'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleClearCampaignForm}
              className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors cursor-pointer self-start lg:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Campaign Form</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#F8FAF9] border border-slate-200/70 rounded-2xl p-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Campaign Country
              </label>
              <SearchableCountrySelect
                value={campaignCountry}
                onChange={setCampaignCountry}
                placeholder="Select country..."
                accentText
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Campaign Date
              </label>
              <FormattedDateInput
                value={campaignDate}
                onChange={setCampaignDate}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Actions (Choose Action)
              </label>
              <select
                value={actionMode}
                onChange={(e) => {
                  const mode = e.target.value;
                  setActionMode(mode);
                  if (mode === 'create') {
                    handleClearCampaignForm();
                  }
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              >
                <option value="create">Create</option>
                <option value="update">Update</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Search Candidate {actionMode === 'update' ? '(Required)' : '(Optional)'}
              </label>
              <select
                disabled={actionMode !== 'update'}
                value={selectedPlayerId}
                onChange={(e) => handleSelectCandidateForUpdate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              >
                <option value="">
                  {actionMode === 'update' ? 'Select a player...' : 'Switch Actions to Update'}
                </option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.surnameFirstNameDobKey}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {playerError && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-700">
            {playerError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Surname First Name Date of Birth Key (Condensed Key)
              </label>
              <input
                type="text"
                readOnly
                value={formatDobKey(playerSurname.trim(), playerFirstName.trim(), playerDob)}
                placeholder="Auto-generated (e.g. BORA Yesilkaynak 02/07/1968)"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 text-slate-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Creation/Update Date
              </label>
              <FormattedDateInput
                value={playerCreationDate}
                onChange={setPlayerCreationDate}
                disabled={isUpdateMode}
                className="bg-slate-50"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                ID No. (Unique ID)
              </label>
              <input
                type="text"
                readOnly
                value={playerIdNo}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-xl bg-slate-50 text-slate-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Surname
              </label>
              <input
                type="text"
                required={!isUpdateMode}
                disabled={isUpdateMode}
                value={playerSurname}
                onChange={(e) => setPlayerSurname(e.target.value)}
                placeholder="BORA"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                First Name
              </label>
              <input
                type="text"
                required={!isUpdateMode}
                disabled={isUpdateMode}
                value={playerFirstName}
                onChange={(e) => setPlayerFirstName(e.target.value)}
                placeholder="Yesilkaynak"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Date of Birth
              </label>
              <FormattedDateInput
                value={playerDob}
                onChange={setPlayerDob}
                disabled={isUpdateMode}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Country of Birth
              </label>
              <SearchableCountrySelect
                value={playerCountry}
                onChange={setPlayerCountry}
                placeholder="Country..."
                disabled={isUpdateMode}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                City of Birth
              </label>
              <input
                type="text"
                disabled={isUpdateMode}
                value={playerCity}
                onChange={(e) => setPlayerCity(e.target.value)}
                placeholder="City..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Sex</label>
              <select
                disabled={isUpdateMode}
                value={playerSex}
                onChange={(e) => setPlayerSex(e.target.value)}
                className="w-full px-2.5 py-2 text-sm border border-slate-200 rounded-xl bg-white disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              >
                <option value="M">M</option>
                <option value="F">F</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                disabled={isUpdateMode}
                value={playerEmail}
                onChange={(e) => setPlayerEmail(e.target.value)}
                placeholder="player@gmail.com"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Telephone
              </label>
              <input
                type="text"
                disabled={isUpdateMode}
                value={playerTelephone}
                onChange={(e) => setPlayerTelephone(e.target.value)}
                placeholder="(77) 414-6222"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Postal Address
              </label>
              <input
                type="text"
                disabled={isUpdateMode}
                value={playerPostalAddress}
                onChange={(e) => setPlayerPostalAddress(e.target.value)}
                placeholder="Street, City"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              />
            </div>

            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={creatingPlayer || (isUpdateMode && !selectedPlayerId)}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0C5F42] hover:bg-[#094D35] disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {creatingPlayer
                    ? 'Saving...'
                    : actionMode === 'update'
                    ? 'Update'
                    : 'Create Player'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-slate-950">Players</h2>
            <span className="text-xs font-semibold text-[#0B6B46] bg-emerald-50 px-2.5 py-1 rounded-full">
              {players.length} Players
            </span>
          </div>
        </div>

        {playerSuccess && (
          <div className="mx-6 mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-medium text-[#0B6B46] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{playerSuccess}</span>
          </div>
        )}

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading players...</div>
        ) : players.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No players yet.</div>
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

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => !creatingPlayer && setConfirmOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <h3 className="text-lg font-bold text-slate-950">Confirm Campaign Update</h3>
              <p className="text-xs text-slate-500 mt-1">
                Please confirm adding this new campaign to the player&apos;s record and history.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Candidate</span>
                <span className="font-bold text-slate-900">
                  {formatDobKey(playerSurname.trim(), playerFirstName.trim(), playerDob)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">ID No.</span>
                <span className="font-mono font-semibold text-slate-800">{playerIdNo}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Campaign Country</span>
                <span className="font-semibold text-[#0B6B46]">{campaignCountry || '—'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Campaign Date</span>
                <span className="font-semibold text-slate-900">
                  {formatDisplayDate(campaignDate)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={creatingPlayer}
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={creatingPlayer}
                onClick={executeSave}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#0C5F42] hover:bg-[#094D35] text-white shadow-sm cursor-pointer disabled:opacity-60"
              >
                {creatingPlayer ? 'Updating...' : 'Confirm Update'}
              </button>
            </div>
          </div>
        </div>
      )}

      <PlayerProfileModal
        player={viewingPlayer}
        medical={
          viewingPlayer
            ? medicalRecords.find((m) => m.playerId === viewingPlayer.id) || null
            : null
        }
        medicalHistory={
          viewingPlayer ? medicalRecords.filter((m) => m.playerId === viewingPlayer.id) : []
        }
        sports={
          viewingPlayer
            ? sportsRecords.find((s) => s.playerId === viewingPlayer.id) || null
            : null
        }
        sportsHistory={
          viewingPlayer ? sportsRecords.filter((s) => s.playerId === viewingPlayer.id) : []
        }
        onClose={() => setViewingPlayer(null)}
        onOpenMedical={onOpenMedical}
        onOpenSports={onOpenSports}
      />
    </div>
  );
}
