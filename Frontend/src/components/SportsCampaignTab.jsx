import { useState, useEffect } from 'react';
import { Plus, RotateCcw, CheckCircle2, Pencil, Lock, X, Eye } from 'lucide-react';
import { createSportsCampaign, updateSportsCampaign } from '../api/sportsApi';
import PlayerProfileModal from './PlayerProfileModal';
import SearchablePlayerSelect from './SearchablePlayerSelect';
import Pagination from './Pagination';
import { formatDisplayDate } from '../utils/dateFormat';

const EMPTY_SPORTS_FIELDS = {
  position: '',
  preferredFoot: '',
  explosiveness: '',
  shootingAccuracy: '',
  headingAccuracy: '',
  ballControl: '',
  teamSpirit: '',
  penalty: '',
  ballRecovery: '',
  corner: '',
  juggling: '',
  shotPower: '',
  sprint60m: '',
  sprint100m: '',
  distanceCovered: '',
  standingStartSpeed: '',
  flyingStartSpeed: '',
  endurance: '',
};

const TECHNICAL_FIELDS = [
  { key: 'position', label: 'Position', placeholder: 'Right Winger' },
  { key: 'preferredFoot', label: 'Preferred Foot', placeholder: 'Left and Right' },
  { key: 'explosiveness', label: 'Explosiveness', placeholder: '10' },
  { key: 'shootingAccuracy', label: 'Shooting Accuracy', placeholder: '5' },
  { key: 'headingAccuracy', label: 'Heading Accuracy', placeholder: '6' },
  { key: 'ballControl', label: 'Ball Control', placeholder: '8' },
  { key: 'teamSpirit', label: 'Team Spirit', placeholder: '10' },
  { key: 'penalty', label: 'Penalty', placeholder: '8' },
  { key: 'ballRecovery', label: 'Ball Recovery', placeholder: '6' },
  { key: 'corner', label: 'Corner', placeholder: 'Left Inswinging' },
  { key: 'juggling', label: 'Juggling', placeholder: '5' },
];

const PHYSICAL_FIELDS = [
  { key: 'shotPower', label: 'Shot Power', placeholder: '—' },
  { key: 'sprint60m', label: '60-Metre Sprint', placeholder: '—' },
  { key: 'sprint100m', label: '100-Metre Sprint', placeholder: '—' },
  { key: 'distanceCovered', label: 'Distance Covered (km)', placeholder: '—' },
  { key: 'standingStartSpeed', label: 'Standing Start Speed', placeholder: '—' },
  { key: 'flyingStartSpeed', label: 'Flying Start Speed', placeholder: '—' },
  { key: 'endurance', label: 'Endurance', placeholder: '—' },
];

function extractSportsFields(record) {
  const next = {};
  Object.keys(EMPTY_SPORTS_FIELDS).forEach((k) => {
    next[k] = record && record[k] != null ? String(record[k]) : '';
  });
  return next;
}

export default function SportsCampaignTab({
  players,
  records,
  medicalRecords = [],
  loading,
  selectedPlayerId,
  onSelectPlayerId,
  defaultCampaignCountry,
  defaultCampaignDate,
  onOpenMedical,
  onRefresh,
}) {
  const [fields, setFields] = useState(EMPTY_SPORTS_FIELDS);
  const [editingRecordId, setEditingRecordId] = useState(null);
  const [selectedCampaignKey, setSelectedCampaignKey] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [viewingRecord, setViewingRecord] = useState(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const safePage = Math.min(page, Math.max(1, Math.ceil(records.length / pageSize)));
  const paginatedRecords = records.slice((safePage - 1) * pageSize, safePage * pageSize);

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId) || null;
  const playerCampaigns = selectedPlayer
    ? Array.isArray(selectedPlayer.campaignHistory) && selectedPlayer.campaignHistory.length > 0
      ? selectedPlayer.campaignHistory.map((h) => ({
          campaignCountry: h.campaignCountry || null,
          campaignDate: h.campaignDate || null,
          key: `${h.campaignCountry || ''}__${h.campaignDate || ''}`,
        }))
      : selectedPlayer.campaignCountry || selectedPlayer.campaignDate
      ? [
          {
            campaignCountry: selectedPlayer.campaignCountry || null,
            campaignDate: selectedPlayer.campaignDate || null,
            key: `${selectedPlayer.campaignCountry || ''}__${selectedPlayer.campaignDate || ''}`,
          },
        ]
      : []
    : [];

  const selectedCampaign =
    playerCampaigns.find((c) => c.key === selectedCampaignKey) || playerCampaigns[0] || null;

  const targetCampaignCountry =
    selectedCampaign?.campaignCountry ?? selectedPlayer?.campaignCountry ?? defaultCampaignCountry ?? null;
  const targetCampaignDate =
    selectedCampaign?.campaignDate ?? selectedPlayer?.campaignDate ?? defaultCampaignDate ?? null;

  const existingRecord = editingRecordId
    ? records.find((r) => r.id === editingRecordId) || null
    : selectedPlayerId
    ? records.find(
        (r) =>
          r.playerId === selectedPlayerId &&
          (r.campaignCountry || null) === targetCampaignCountry &&
          (r.campaignDate || null) === targetCampaignDate
      ) || null
    : null;
  const isLocked = Boolean(existingRecord) && !isEditing;

  const effectiveCampaignCountry =
    existingRecord?.campaignCountry || targetCampaignCountry || '—';
  const effectiveCampaignDate =
    existingRecord?.campaignDate || targetCampaignDate || '—';

  useEffect(() => {
    if (!selectedPlayer) {
      setSelectedCampaignKey('');
      return;
    }
    if (editingRecordId) return;
    const stillValid = playerCampaigns.some((c) => c.key === selectedCampaignKey);
    if (!stillValid) {
      const pending = playerCampaigns.find(
        (c) =>
          !records.some(
            (r) =>
              r.playerId === selectedPlayer.id &&
              (r.campaignCountry || null) === c.campaignCountry &&
              (r.campaignDate || null) === c.campaignDate
          )
      );
      setSelectedCampaignKey((pending || playerCampaigns[0])?.key || '');
    }
  }, [selectedPlayerId, playerCampaigns.length]);

  useEffect(() => {
    if (editingRecordId && existingRecord && existingRecord.playerId !== selectedPlayerId) {
      setEditingRecordId(null);
      return;
    }
    if (existingRecord) {
      setFields(extractSportsFields(existingRecord));
      if (!editingRecordId) {
        setIsEditing(false);
      }
    } else {
      setFields(EMPTY_SPORTS_FIELDS);
      setIsEditing(false);
    }
    setError('');
  }, [selectedPlayerId, existingRecord?.id, existingRecord?.updatedAt, targetCampaignCountry, targetCampaignDate]);

  const TEXT_ONLY_FIELDS = new Set(['position', 'preferredFoot']);

  const handleFieldChange = (key, value) => {
    const nextValue = TEXT_ONLY_FIELDS.has(key) ? value.replace(/[0-9]/g, '') : value;
    setFields((prev) => ({ ...prev, [key]: nextValue }));
  };

  const handleClear = () => {
    setFields(EMPTY_SPORTS_FIELDS);
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    if (existingRecord) {
      setFields(extractSportsFields(existingRecord));
    }
    setEditingRecordId(null);
    setIsEditing(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedPlayerId) {
      setError('Please select a player candidate first.');
      return;
    }

    if (isLocked) {
      return;
    }

    setSaving(true);
    try {
      const payload = {
        playerId: selectedPlayerId,
        campaignCountry: targetCampaignCountry,
        campaignDate: targetCampaignDate,
        ...fields,
      };

      if (existingRecord) {
        await updateSportsCampaign(existingRecord.id, {
          ...payload,
          campaignCountry: existingRecord.campaignCountry || payload.campaignCountry,
          campaignDate: existingRecord.campaignDate || payload.campaignDate,
        });
        setSuccess(
          `Sports Campaign updated for "${selectedPlayer?.surnameFirstNameDobKey || ''}".`
        );
        setEditingRecordId(null);
        setIsEditing(false);
      } else {
        await createSportsCampaign(payload);
        setSuccess(
          `Sports Campaign saved for "${selectedPlayer?.surnameFirstNameDobKey || ''}" (${payload.campaignCountry || '—'} · ${payload.campaignDate || '—'}).`
        );
        setEditingRecordId(null);
        setIsEditing(false);
      }

      onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save sports campaign.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = isLocked
    ? 'w-full px-2.5 py-1.5 text-xs bg-slate-100 text-slate-600 border border-slate-200 rounded-lg cursor-not-allowed focus:outline-none'
    : 'w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]';

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 sm:p-6">
        <div className="mb-4 pb-4 border-b border-slate-200/80 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-bold text-slate-950">
                  Level 3 · Current Sports Campaign
                </h2>
                {existingRecord && !isEditing && (
                  <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    <Lock className="w-3 h-3" />
                    Saved · Read-only
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Record technical profile and physical profile metrics for the selected player.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto">
              {existingRecord && !isEditing ? (
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setSuccess('');
                    setIsEditing(true);
                  }}
                  className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-bold px-3.5 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Sports Data</span>
                </button>
              ) : existingRecord && isEditing ? (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear Sports Form</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8FAF9] border border-slate-200/70 rounded-2xl p-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Candidate (Player)
              </label>
              <SearchablePlayerSelect
                players={players}
                value={selectedPlayerId}
                onChange={(id) => {
                  setSuccess('');
                  onSelectPlayerId(id);
                }}
                placeholder="Search & select player..."
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Campaign Country
              </label>
              {playerCampaigns.length > 0 ? (
                <select
                  value={selectedCampaign?.key || ''}
                  onChange={(e) => {
                    setEditingRecordId(null);
                    setIsEditing(false);
                    setError('');
                    setSuccess('');
                    setSelectedCampaignKey(e.target.value);
                  }}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl font-medium text-[#0B6B46] focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
                >
                  {playerCampaigns.map((c) => {
                    const hasData = records.some(
                      (r) =>
                        r.playerId === selectedPlayerId &&
                        (r.campaignCountry || null) === c.campaignCountry &&
                        (r.campaignDate || null) === c.campaignDate
                    );
                    return (
                      <option key={c.key} value={c.key}>
                        {c.campaignCountry || '—'} · {formatDisplayDate(c.campaignDate)} ({hasData ? 'Saved' : 'Pending'})
                      </option>
                    );
                  })}
                </select>
              ) : (
                <input
                  type="text"
                  readOnly
                  value={effectiveCampaignCountry}
                  className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-xl font-medium text-[#0B6B46] focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Campaign Date
              </label>
              <input
                type="text"
                readOnly
                value={effectiveCampaignDate === '—' ? '—' : formatDisplayDate(effectiveCampaignDate)}
                className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-xl text-slate-700 focus:outline-none"
              />
            </div>
          </div>

          {selectedPlayer && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 bg-emerald-50/60 border border-emerald-200/70 rounded-xl px-4 py-2.5 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  ID No.
                </span>
                <span className="font-mono font-semibold text-slate-900">
                  {selectedPlayer.idNo}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Date of Birth
                </span>
                <span className="font-semibold text-slate-900">
                  {formatDisplayDate(selectedPlayer.dateOfBirth)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Country of Birth
                </span>
                <span className="font-semibold text-slate-900">
                  {selectedPlayer.countryOfBirth || '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  City of Birth
                </span>
                <span className="font-semibold text-slate-900">
                  {selectedPlayer.cityOfBirth || '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Sex
                </span>
                <span className="font-semibold text-slate-900">{selectedPlayer.sex || '—'}</span>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-medium text-[#0B6B46] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="border border-amber-200/90 rounded-2xl p-3 bg-amber-50/40">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-amber-800 mb-2">
              Technical Profile
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {TECHNICAL_FIELDS.map((f) => (
                <div key={f.key}>
                  <label className="block text-[10px] font-semibold text-slate-700 mb-1 truncate">
                    {f.label}
                  </label>
                  {f.key === 'preferredFoot' ? (
                    <select
                      disabled={isLocked}
                      value={fields[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select foot...</option>
                      <option value="Left">Left</option>
                      <option value="Right">Right</option>
                      <option value="Left and Right">Left and Right</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      disabled={isLocked}
                      value={fields[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      placeholder={f.placeholder}
                      className={inputClass}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="border border-orange-200/90 rounded-2xl p-3 bg-orange-50/40">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-orange-800 mb-2">
              Physical Profile
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {PHYSICAL_FIELDS.map((f) => (
                <div key={f.key}>
                  <label className="block text-[10px] font-semibold text-slate-700 mb-1 truncate">
                    {f.label}
                  </label>
                  {f.key === 'preferredFoot' ? (
                    <select
                      disabled={isLocked}
                      value={fields[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select foot...</option>
                      <option value="Left">Left</option>
                      <option value="Right">Right</option>
                      <option value="Left and Right">Left and Right</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      disabled={isLocked}
                      value={fields[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      placeholder={f.placeholder}
                      className={inputClass}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-1">
            {existingRecord && !isEditing ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setSuccess('');
                  setIsEditing(true);
                }}
                className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-bold px-6 py-2.5 rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit Sports Campaign</span>
              </button>
            ) : (
              <>
                {existingRecord && isEditing && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-[#0C5F42] hover:bg-[#094D35] disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {existingRecord ? (
                    <Pencil className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  <span>
                    {saving
                      ? 'Saving...'
                      : existingRecord
                        ? 'Update Sports Campaign'
                        : 'Save Sports Campaign'}
                  </span>
                </button>
              </>
            )}
          </div>
        </form>
      </div>

      {/* Saved Sports Campaign Records Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-slate-950">Sports Campaign Records</h2>
            <span className="text-xs font-semibold text-[#0B6B46] bg-emerald-50 px-2.5 py-1 rounded-full">
              {records.length} Records
            </span>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading sports records...</div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No sports campaign records yet. Select a player above and submit the form.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-black">
                  <th className="px-4 py-3 whitespace-nowrap">ID No.</th>
                  <th className="px-4 py-3 whitespace-nowrap">Candidate</th>
                  <th className="px-4 py-3 whitespace-nowrap">Position</th>
                  <th className="px-4 py-3 whitespace-nowrap">Preferred Foot</th>
                  <th className="px-4 py-3 whitespace-nowrap">Ball Control</th>
                  <th className="px-4 py-3 whitespace-nowrap">Shot Power</th>
                  <th className="px-4 py-3 whitespace-nowrap">60m Sprint</th>
                  <th className="px-4 py-3 whitespace-nowrap">100m Sprint</th>
                  <th className="px-4 py-3 whitespace-nowrap">Endurance</th>
                  <th className="px-4 py-3 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {paginatedRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {r.idNo}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                      {r.surnameFirstNameDobKey}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.position || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.preferredFoot || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.ballControl || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.shotPower || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.sprint60m || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.sprint100m || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{r.endurance || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectPlayerId(r.playerId);
                            setSelectedCampaignKey(`${r.campaignCountry || ''}__${r.campaignDate || ''}`);
                            setEditingRecordId(r.id);
                            setFields(extractSportsFields(r));
                            setIsEditing(true);
                            setError('');
                            setSuccess('');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          title="Edit sports details"
                          aria-label="Edit sports details"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-100 hover:bg-amber-400 text-amber-900 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setViewingRecord(r)}
                          title="View full player details"
                          aria-label="View full player details"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#0C5F42] text-slate-700 hover:text-white transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination
              currentPage={safePage}
              totalItems={records.length}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}
      </div>

      <PlayerProfileModal
        player={
          viewingRecord
            ? players.find((p) => p.id === viewingRecord.playerId) || {
              id: viewingRecord.playerId,
              idNo: viewingRecord.idNo,
              surnameFirstNameDobKey: viewingRecord.surnameFirstNameDobKey,
              surname: viewingRecord.surnameFirstNameDobKey,
              firstName: '',
              dateOfBirth: viewingRecord.dateOfBirth,
              countryOfBirth: viewingRecord.countryOfBirth,
              cityOfBirth: viewingRecord.cityOfBirth,
              sex: viewingRecord.sex,
              height: viewingRecord.height,
              campaignCountry: viewingRecord.campaignCountry,
              campaignDate: viewingRecord.campaignDate,
            }
            : null
        }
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
      />
    </div>
  );
}
