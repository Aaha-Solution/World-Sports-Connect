import { useState, useEffect } from 'react';
import { Plus, RotateCcw, CheckCircle2, Eye, Pencil, Lock, X } from 'lucide-react';
import { createMedicalCampaign, updateMedicalCampaign } from '../api/medicalApi';
import PlayerProfileModal from './PlayerProfileModal';
import Pagination from './Pagination';
import { formatDisplayDate } from '../utils/dateFormat';

const EMPTY_MEDICAL_FIELDS = {
  weight: '',
  height: '',
  bodyMassIndex: '',
  fatMass: '',
  leanMass: '',
  muscleMass: '',
  boneMineralContent: '',
  fatFreeHydration: '',
  totalWater: '',
  intracellularWater: '',
  extracellularWater: '',
  activityLevel: '',
  basalMetabolism: '',
  energyRequirements: '',
  activeCellMass: '',
  proteinMass: '',
  skinfoldFatThickness: '',
  bloodPressure: '',
  systolicPressure: '',
  diastolicPressure: '',
  meanArterialPressure: '',
  heartRate: '',
  oxygenStructuring: '',
  arterialElasticity: '',
  arterialStiffness: '',
  bloodPressureIndex: '',
  heartRateVariability: '',
  pulseRate: '',
  averageHeartRate: '',
  respiratoryRate: '',
  bodyTemperature: '',
};

const MEDICAL_SECTIONS = [
  {
    title: 'Biometrics',
    fields: [
      { key: 'weight', label: 'Weight', unit: 'kg' },
      { key: 'height', label: 'Height', unit: 'cm' },
      { key: 'bodyMassIndex', label: 'Body mass index (BMI)', unit: 'kg/m²' },
    ],
  },
  {
    title: 'Body Composition',
    fields: [
      { key: 'fatMass', label: 'Fat mass', unit: 'kg / %' },
      { key: 'leanMass', label: 'Lean mass', unit: 'kg' },
      { key: 'muscleMass', label: 'Muscle mass', unit: 'kg' },
      { key: 'boneMineralContent', label: 'Bone mineral content', unit: 'kg' },
    ],
  },
  {
    title: 'Hydration',
    fields: [
      { key: 'fatFreeHydration', label: 'Body hydration', unit: '%' },
      { key: 'totalWater', label: 'Total body water', unit: 'L' },
      { key: 'intracellularWater', label: 'Intracellular water', unit: 'L' },
      { key: 'extracellularWater', label: 'Extracellular water', unit: 'L' },
    ],
  },
  {
    title: 'Metabolism',
    fields: [
      { key: 'activityLevel', label: 'Physical activity level', unit: 'PAL 1.2–2.5' },
      { key: 'basalMetabolism', label: 'Basal metabolic rate', unit: 'kcal/day' },
      { key: 'energyRequirements', label: 'Energy requirements', unit: 'kcal/day' },
      { key: 'activeCellMass', label: 'Body cell mass', unit: 'kg' },
      { key: 'proteinMass', label: 'Body protein', unit: 'kg' },
    ],
  },
  {
    title: 'Skinfold & Blood Pressure',
    fields: [
      { key: 'skinfoldFatThickness', label: 'Skinfold fat thickness', unit: 'mm' },
      { key: 'bloodPressure', label: 'Blood pressure', unit: 'mmHg' },
      { key: 'systolicPressure', label: 'Systolic pressure', unit: 'mmHg' },
      { key: 'diastolicPressure', label: 'Diastolic pressure', unit: 'mmHg' },
      { key: 'meanArterialPressure', label: 'Mean arterial pressure', unit: 'mmHg' },
      { key: 'heartRate', label: 'Heart rate', unit: 'bpm' },
    ],
  },
  {
    title: 'Oximetry',
    fields: [
      { key: 'oxygenStructuring', label: 'Oxygen saturation (SpO₂)', unit: '%' },
      { key: 'arterialElasticity', label: 'Cardiac elasticity', unit: '%' },
      { key: 'arterialStiffness', label: 'Arterial stiffness', unit: 'm/s or %' },
      { key: 'bloodPressureIndex', label: 'Blood pressure index', unit: 'ratio' },
      { key: 'heartRateVariability', label: 'Heart rate variability', unit: 'ms' },
      { key: 'pulseRate', label: 'Pulse rate', unit: 'bpm' },
      { key: 'averageHeartRate', label: 'Average heart rate', unit: 'bpm' },
      { key: 'respiratoryRate', label: 'Respiratory rate', unit: 'breaths/min' },
    ],
  },
  {
    title: 'Thermometer',
    fields: [{ key: 'bodyTemperature', label: 'Body temperature', unit: '°C' }],
  },
];

function extractMedicalFields(record) {
  const next = {};
  Object.keys(EMPTY_MEDICAL_FIELDS).forEach((k) => {
    next[k] = record && record[k] != null ? String(record[k]) : '';
  });
  return next;
}

export default function MedicalCampaignTab({
  players,
  records,
  sportsRecords = [],
  loading,
  selectedPlayerId,
  onSelectPlayerId,
  defaultCampaignCountry,
  defaultCampaignDate,
  onMedicalSaved,
  onOpenSports,
  onRefresh,
}) {
  const [fields, setFields] = useState(EMPTY_MEDICAL_FIELDS);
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
      setFields(extractMedicalFields(existingRecord));
      if (!editingRecordId) {
        setIsEditing(false);
      }
    } else {
      setFields(EMPTY_MEDICAL_FIELDS);
      setIsEditing(false);
    }
    setError('');
  }, [selectedPlayerId, existingRecord?.id, existingRecord?.updatedAt, targetCampaignCountry, targetCampaignDate]);

  const handleFieldChange = (key, value) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleClear = () => {
    setFields(EMPTY_MEDICAL_FIELDS);
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    if (existingRecord) {
      setFields(extractMedicalFields(existingRecord));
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
        height: fields.height ? Number(fields.height) : null,
      };

      if (existingRecord) {
        await updateMedicalCampaign(existingRecord.id, {
          ...payload,
          campaignCountry: existingRecord.campaignCountry || payload.campaignCountry,
          campaignDate: existingRecord.campaignDate || payload.campaignDate,
        });
        setSuccess(
          `Medical Campaign updated for "${selectedPlayer?.surnameFirstNameDobKey || ''}".`
        );
        setEditingRecordId(null);
        setIsEditing(false);
        onRefresh();
      } else {
        await createMedicalCampaign(payload);
        setSuccess(
          `Medical Campaign saved for "${selectedPlayer?.surnameFirstNameDobKey || ''}" (${payload.campaignCountry || '—'} · ${payload.campaignDate || '—'}).`
        );
        setEditingRecordId(null);
        setIsEditing(false);
        onRefresh();
        if (onMedicalSaved) {
          onMedicalSaved(selectedPlayerId);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save medical campaign.');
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
                  Level 2 · Current Medical Campaign
                </h2>
                {existingRecord && !isEditing && (
                  <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    <Lock className="w-3 h-3" />
                    Saved · Read-only
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Record biometrics, body composition, oximetry, hydration, metabolism, and blood pressure for the selected player.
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
                  <span>Edit Medical Data</span>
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
                  <span>Clear Medical Form</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8FAF9] border border-slate-200/70 rounded-2xl p-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                Candidate (Player)
              </label>
              <select
                value={selectedPlayerId}
                onChange={(e) => {
                  setSuccess('');
                  onSelectPlayerId(e.target.value);
                }}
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
                  {existingRecord?.height
                    ? `${existingRecord.height} cm`
                    : selectedPlayer.height
                    ? `${selectedPlayer.height} cm`
                    : '—'}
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
          {/* Row 1: Biometrics + Body Composition */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-5 border border-amber-200/90 rounded-2xl p-3 bg-amber-50/40">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-amber-800 mb-2">
                {MEDICAL_SECTIONS[0].title}
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                {MEDICAL_SECTIONS[0].fields.map((f) => (
                  <div key={f.key}>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1 truncate" title={`${f.label} (${f.unit})`}>
                      {f.label}{' '}
                      <span className="text-amber-700 font-medium">({f.unit})</span>
                    </label>
                    <input
                      type={f.key === 'height' ? 'number' : 'text'}
                      step={f.key === 'height' ? '0.1' : undefined}
                      disabled={isLocked}
                      value={fields[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      placeholder={f.key === 'height' ? '175 cm' : f.unit}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 border border-orange-200/90 rounded-2xl p-3 bg-orange-50/40">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-orange-800 mb-2">
                {MEDICAL_SECTIONS[1].title}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {MEDICAL_SECTIONS[1].fields.map((f) => (
                  <div key={f.key}>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1 truncate" title={`${f.label} (${f.unit})`}>
                      {f.label}{' '}
                      <span className="text-orange-700 font-medium">({f.unit})</span>
                    </label>
                    <input
                      type="text"
                      disabled={isLocked}
                      value={fields[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      placeholder={f.unit}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Row 2: Hydration + Metabolism */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-5 border border-cyan-200/90 rounded-2xl p-3 bg-cyan-50/40">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-cyan-800 mb-2">
                {MEDICAL_SECTIONS[2].title}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {MEDICAL_SECTIONS[2].fields.map((f) => (
                  <div key={f.key}>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1 truncate" title={`${f.label} (${f.unit})`}>
                      {f.label}{' '}
                      <span className="text-cyan-700 font-medium">({f.unit})</span>
                    </label>
                    <input
                      type="text"
                      disabled={isLocked}
                      value={fields[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      placeholder={f.unit}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 border border-violet-200/90 rounded-2xl p-3 bg-violet-50/40">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-violet-800 mb-2">
                {MEDICAL_SECTIONS[3].title}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {MEDICAL_SECTIONS[3].fields.map((f) => (
                  <div key={f.key}>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1 truncate" title={`${f.label} (${f.unit})`}>
                      {f.label}{' '}
                      <span className="text-violet-700 font-medium">({f.unit})</span>
                    </label>
                    <input
                      type="text"
                      disabled={isLocked}
                      value={fields[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      placeholder={f.unit}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: Skinfold & Blood Pressure + Thermometer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-10 border border-rose-200/90 rounded-2xl p-3 bg-rose-50/40">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-rose-800 mb-2">
                {MEDICAL_SECTIONS[4].title}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {MEDICAL_SECTIONS[4].fields.map((f) => (
                  <div key={f.key}>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1 truncate" title={`${f.label} (${f.unit})`}>
                      {f.label}{' '}
                      <span className="text-rose-700 font-medium">({f.unit})</span>
                    </label>
                    <input
                      type="text"
                      disabled={isLocked}
                      value={fields[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      placeholder={f.unit}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 border border-emerald-200/90 rounded-2xl p-3 bg-emerald-50/40">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 mb-2">
                {MEDICAL_SECTIONS[6].title}
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                {MEDICAL_SECTIONS[6].fields.map((f) => (
                  <div key={f.key}>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1 truncate" title={`${f.label} (${f.unit})`}>
                      {f.label}{' '}
                      <span className="text-emerald-700 font-medium">({f.unit})</span>
                    </label>
                    <input
                      type="text"
                      disabled={isLocked}
                      value={fields[f.key]}
                      onChange={(e) => handleFieldChange(f.key, e.target.value)}
                      placeholder={f.unit}
                      className={inputClass}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Row 4: Oximetry */}
          <div className="border border-sky-200/90 rounded-2xl p-3 bg-sky-50/40">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-sky-800 mb-2">
              {MEDICAL_SECTIONS[5].title}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {MEDICAL_SECTIONS[5].fields.map((f) => (
                <div key={f.key}>
                  <label className="block text-[10px] font-semibold text-slate-700 mb-1 truncate" title={`${f.label} (${f.unit})`}>
                    {f.label}{' '}
                    <span className="text-sky-700 font-medium">({f.unit})</span>
                  </label>
                  <input
                    type="text"
                    disabled={isLocked}
                    value={fields[f.key]}
                    onChange={(e) => handleFieldChange(f.key, e.target.value)}
                    placeholder={f.unit}
                    className={inputClass}
                  />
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
                <span>Edit Medical Campaign</span>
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
                      ? 'Update Medical Campaign'
                      : 'Save Medical Campaign'}
                  </span>
                </button>
              </>
            )}
          </div>
        </form>
      </div>

      {/* Saved Medical Campaign Records Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-base font-bold text-slate-950">Medical Campaign Records</h2>
            <span className="text-xs font-semibold text-[#0B6B46] bg-emerald-50 px-2.5 py-1 rounded-full">
              {records.length} Records
            </span>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading medical records...</div>
        ) : records.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No medical campaign records yet. Select a player above and submit the form.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/70 text-[11px] font-bold uppercase tracking-wider text-black">
                  <th className="px-4 py-3 whitespace-nowrap">ID No.</th>
                  <th className="px-4 py-3 whitespace-nowrap">Candidate</th>
                  <th className="px-4 py-3 whitespace-nowrap">Campaign Country</th>
                  <th className="px-4 py-3 whitespace-nowrap">Campaign Date</th>
                  <th className="px-3 py-3 whitespace-nowrap">Weight</th>
                  <th className="px-3 py-3 whitespace-nowrap">Height</th>
                  <th className="px-3 py-3 whitespace-nowrap">BMI</th>
                  <th className="px-3 py-3 whitespace-nowrap">Fat Mass</th>
                  <th className="px-3 py-3 whitespace-nowrap">Muscle Mass</th>
                  <th className="px-3 py-3 whitespace-nowrap">Heart Rate</th>
                  <th className="px-3 py-3 whitespace-nowrap">BP (Sys/Dia)</th>
                  <th className="px-3 py-3 whitespace-nowrap">Temp</th>
                  <th className="px-3 py-3 whitespace-nowrap text-right">Actions</th>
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
                    <td className="px-4 py-3 whitespace-nowrap">{r.campaignCountry || '—'}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {formatDisplayDate(r.campaignDate)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.weight ? `${r.weight} kg` : '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {r.height ? `${r.height} cm` : '—'}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.bodyMassIndex ? `${r.bodyMassIndex} kg/m²` : '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.fatMass ? `${r.fatMass} kg` : '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.muscleMass ? `${r.muscleMass} kg` : '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{r.heartRate ? `${r.heartRate} bpm` : '—'}</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {r.systolicPressure || '—'} / {r.diastolicPressure || '—'} mmHg
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {r.bodyTemperature ? `${r.bodyTemperature} °C` : '—'}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onSelectPlayerId(r.playerId);
                            setSelectedCampaignKey(`${r.campaignCountry || ''}__${r.campaignDate || ''}`);
                            setEditingRecordId(r.id);
                            setFields(extractMedicalFields(r));
                            setIsEditing(true);
                            setError('');
                            setSuccess('');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          title="Edit medical details"
                          aria-label="Edit medical details"
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-100 hover:bg-amber-400 text-amber-900 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setViewingRecord(r)}
                          title="View medical details"
                          aria-label="View medical details"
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
        medical={viewingRecord}
        medicalHistory={viewingRecord ? [viewingRecord] : []}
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
        sports={
          viewingRecord
            ? sportsRecords.find(
                (s) =>
                  s.playerId === viewingRecord.playerId &&
                  (s.campaignCountry || null) === (viewingRecord.campaignCountry || null) &&
                  (s.campaignDate || null) === (viewingRecord.campaignDate || null)
              ) || null
            : null
        }
        sportsHistory={
          viewingRecord
            ? sportsRecords.filter(
                (s) =>
                  s.playerId === viewingRecord.playerId &&
                  (s.campaignCountry || null) === (viewingRecord.campaignCountry || null) &&
                  (s.campaignDate || null) === (viewingRecord.campaignDate || null)
              )
            : []
        }
        onClose={() => setViewingRecord(null)}
        onOpenSports={onOpenSports}
      />
    </div>
  );
}
