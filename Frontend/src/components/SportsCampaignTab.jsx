import { useState } from 'react';
import { Plus, RotateCcw, CheckCircle2 } from 'lucide-react';
import { createSportsCampaign } from '../api/sportsApi';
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

export default function SportsCampaignTab({
  players,
  records,
  loading,
  selectedPlayerId,
  onSelectPlayerId,
  defaultCampaignCountry,
  defaultCampaignDate,
  onRefresh,
}) {
  const [fields, setFields] = useState(EMPTY_SPORTS_FIELDS);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId) || null;
  const effectiveCampaignCountry =
    selectedPlayer?.campaignCountry || defaultCampaignCountry || '—';
  const effectiveCampaignDate =
    selectedPlayer?.campaignDate || defaultCampaignDate || '—';

  const handleFieldChange = (key, value) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleClear = () => {
    setFields(EMPTY_SPORTS_FIELDS);
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedPlayerId) {
      setError('Please select a player candidate first.');
      return;
    }

    setSaving(true);
    try {
      await createSportsCampaign({
        playerId: selectedPlayerId,
        campaignCountry: selectedPlayer?.campaignCountry || defaultCampaignCountry || null,
        campaignDate: selectedPlayer?.campaignDate || defaultCampaignDate || null,
        ...fields,
      });

      setSuccess(
        `Sports Campaign saved for "${selectedPlayer?.surnameFirstNameDobKey || ''}".`
      );
      setFields(EMPTY_SPORTS_FIELDS);
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save sports campaign.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 sm:p-6">
        <div className="mb-4 pb-4 border-b border-slate-200/80 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Level 3 · Current Sports Campaign
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Record technical profile and physical profile metrics for the selected player.
              </p>
            </div>

            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-xl transition-colors cursor-pointer self-start lg:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Sports Form</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8FAF9] border border-slate-200/70 rounded-2xl p-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Candidate (Player)
              </label>
              <select
                value={selectedPlayerId}
                onChange={(e) => onSelectPlayerId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              >
                <option value="">Select a player...</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.surnameFirstNameDobKey} ({p.idNo})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Campaign Country
              </label>
              <input
                type="text"
                readOnly
                value={effectiveCampaignCountry}
                className="w-full px-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-xl font-medium text-[#0B6B46] focus:outline-none"
              />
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
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 bg-emerald-50/60 border border-emerald-200/70 rounded-xl px-4 py-2.5 text-xs">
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
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                  Height
                </span>
                <span className="font-semibold text-slate-900">
                  {selectedPlayer.height ? `${selectedPlayer.height} m` : '—'}
                </span>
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
                  <input
                    type="text"
                    value={fields[f.key]}
                    onChange={(e) => handleFieldChange(f.key, e.target.value)}
                    placeholder={f.placeholder}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
                  />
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
                  <input
                    type="text"
                    value={fields[f.key]}
                    onChange={(e) => handleFieldChange(f.key, e.target.value)}
                    placeholder={f.placeholder}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-[#0C5F42] hover:bg-[#094D35] disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Sports Campaign'}</span>
            </button>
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
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {records.map((r) => (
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
