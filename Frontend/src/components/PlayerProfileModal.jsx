import { X, HeartPulse, Trophy, FileDown } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { formatDisplayDate } from '../utils/dateFormat';

const MEDICAL_GROUPS = [
  {
    title: 'Biometrics',
    cardClass: 'bg-amber-50/80 border-amber-200',
    titleClass: 'text-amber-800',
    fields: [
      { key: 'weight', label: 'Weight', unit: 'kg' },
      { key: 'height', label: 'Height', unit: 'cm' },
      { key: 'bodyMassIndex', label: 'Body mass index (BMI)', unit: 'kg/m²' },
    ],
  },
  {
    title: 'Body Composition',
    cardClass: 'bg-orange-50/80 border-orange-200',
    titleClass: 'text-orange-800',
    fields: [
      { key: 'fatMass', label: 'Fat mass', unit: 'kg' },
      { key: 'leanMass', label: 'Lean mass', unit: 'kg' },
      { key: 'muscleMass', label: 'Muscle mass', unit: 'kg' },
      { key: 'boneMineralContent', label: 'Bone mineral content', unit: 'kg' },
    ],
  },
  {
    title: 'Hydration',
    cardClass: 'bg-cyan-50/80 border-cyan-200',
    titleClass: 'text-cyan-800',
    fields: [
      { key: 'fatFreeHydration', label: 'Body hydration', unit: '%' },
      { key: 'totalWater', label: 'Total body water', unit: 'L' },
      { key: 'intracellularWater', label: 'Intracellular water', unit: 'L' },
      { key: 'extracellularWater', label: 'Extracellular water', unit: 'L' },
    ],
  },
  {
    title: 'Metabolism',
    cardClass: 'bg-violet-50/80 border-violet-200',
    titleClass: 'text-violet-800',
    fields: [
      { key: 'activityLevel', label: 'Physical activity level', unit: 'PAL' },
      { key: 'basalMetabolism', label: 'Basal metabolic rate', unit: 'kcal/day' },
      { key: 'energyRequirements', label: 'Energy requirements', unit: 'kcal/day' },
      { key: 'activeCellMass', label: 'Body cell mass', unit: 'kg' },
      { key: 'proteinMass', label: 'Body protein', unit: 'kg' },
    ],
  },
  {
    title: 'Skinfold & Blood Pressure',
    cardClass: 'bg-rose-50/80 border-rose-200',
    titleClass: 'text-rose-800',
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
    cardClass: 'bg-sky-50/80 border-sky-200',
    titleClass: 'text-sky-800',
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
    cardClass: 'bg-emerald-50/80 border-emerald-200',
    titleClass: 'text-emerald-800',
    fields: [
      { key: 'bodyTemperature', label: 'Body temperature', unit: '°C' },
    ],
  },
];

const SPORTS_GROUPS = [
  {
    title: 'Technical Profile',
    cardClass: 'bg-indigo-50/80 border-indigo-200',
    titleClass: 'text-indigo-800',
    fields: [
      { key: 'position', label: 'Position' },
      { key: 'preferredFoot', label: 'Preferred Foot' },
      { key: 'explosiveness', label: 'Explosiveness' },
      { key: 'shootingAccuracy', label: 'Shooting Accuracy' },
      { key: 'headingAccuracy', label: 'Heading Accuracy' },
      { key: 'ballControl', label: 'Ball Control' },
      { key: 'teamSpirit', label: 'Team Spirit' },
      { key: 'penalty', label: 'Penalty' },
      { key: 'ballRecovery', label: 'Ball Recovery' },
      { key: 'corner', label: 'Corner' },
      { key: 'juggling', label: 'Juggling' },
    ],
  },
  {
    title: 'Physical Profile',
    cardClass: 'bg-teal-50/80 border-teal-200',
    titleClass: 'text-teal-800',
    fields: [
      { key: 'shotPower', label: 'Shot Power' },
      { key: 'sprint60m', label: '60-Metre Sprint' },
      { key: 'sprint100m', label: '100-Metre Sprint' },
      { key: 'distanceCovered', label: 'Distance Covered (km)' },
      { key: 'standingStartSpeed', label: 'Standing Start Speed' },
      { key: 'flyingStartSpeed', label: 'Flying Start Speed' },
      { key: 'endurance', label: 'Endurance' },
    ],
  },
];

export default function PlayerProfileModal({
  player,
  medical,
  medicalHistory,
  sports,
  sportsHistory,
  campaignHistory,
  onClose,
  onOpenMedical,
  onOpenSports,
}) {
  if (!player) return null;

  const historyList = Array.isArray(campaignHistory)
    ? campaignHistory
    : Array.isArray(player.campaignHistory)
    ? player.campaignHistory
    : [];

  const medicalList =
    Array.isArray(medicalHistory) && medicalHistory.length > 0
      ? medicalHistory
      : medical
      ? [medical]
      : [];

  const sportsList =
    Array.isArray(sportsHistory) && sportsHistory.length > 0
      ? sportsHistory
      : sports
      ? [sports]
      : [];

  const handleExportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 36;
    let y = 0;

    const ensureSpace = (needed = 40) => {
      if (y + needed > pageHeight - 36) {
        doc.addPage();
        y = 36;
      }
    };

    // Emerald Header Banner
    doc.setFillColor(5, 88, 61);
    doc.rect(0, 0, pageWidth, 84, 'F');
    doc.setTextColor(251, 191, 36);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('WORLD SPORTS CONNECT · TALENTFLOW', margin, 26);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(17);
    doc.text(player.surnameFirstNameDobKey || 'Player Profile', margin, 48);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`ID No: ${player.idNo || '—'}`, margin, 66);

    y = 104;

    const drawGridSection = (title, items, headerRgb = [11, 107, 70]) => {
      ensureSpace(60);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...headerRgb);
      doc.text(title.toUpperCase(), margin, y);
      y += 12;

      const cols = 3;
      const colWidth = (pageWidth - margin * 2) / cols;
      const rowHeight = 28;

      items.forEach((item, idx) => {
        const col = idx % cols;
        if (col === 0 && idx > 0) {
          y += rowHeight;
          ensureSpace(rowHeight + 10);
        } else if (col === 0) {
          ensureSpace(rowHeight + 10);
        }

        const x = margin + col * colWidth;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(item.label, x, y + 8);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(String(item.value || '—'), x, y + 20);
      });

      y += rowHeight + 14;
    };

    // Level 1: Candidate & Contact Data
    drawGridSection('Level 1 · Candidate & Contact Data', [
      { label: 'Surname', value: player.surname },
      { label: 'First Name', value: player.firstName },
      { label: 'Date of Birth', value: formatDisplayDate(player.dateOfBirth) },
      { label: 'Country of Birth', value: player.countryOfBirth },
      { label: 'City of Birth', value: player.cityOfBirth },
      { label: 'Sex', value: player.sex },
      {
        label: 'Campaign Country',
        value: player.campaignCountry || medical?.campaignCountry,
      },
      {
        label: 'Campaign Date',
        value: formatDisplayDate(player.campaignDate || medical?.campaignDate),
      },
      { label: 'Email Address', value: player.emailAddress },
      { label: 'Telephone', value: player.telephone },
      { label: 'Postal Address', value: player.postalAddress },
      { label: 'Creation/Update Date', value: formatDisplayDate(player.creationUpdateDate) },
    ]);

    // Campaign History
    if (historyList.length > 0) {
      drawGridSection(
        'Campaign History',
        historyList.map((entry, idx) => ({
          label: `Campaign #${historyList.length - idx}`,
          value: `${entry.campaignCountry || '—'} · ${formatDisplayDate(entry.campaignDate)}`,
        })),
        [15, 118, 110]
      );
    }

    // Level 2: Medical Campaign Data (all campaigns)
    medicalList.forEach((medRec, idx) => {
      const campLabel = ` (${medRec.campaignCountry || '—'} · ${formatDisplayDate(medRec.campaignDate)})`;
      MEDICAL_GROUPS.forEach((group, gIdx) => {
        drawGridSection(
          gIdx === 0 && medicalList.length > 1
            ? `Level 2 · Medical #${medicalList.length - idx}${campLabel} · ${group.title}`
            : `Level 2 · ${group.title}${gIdx === 0 ? campLabel : ''}`,
          group.fields.map((f) => ({
            label: f.label,
            value:
              f.key === 'height'
                ? medRec.height || player.height
                  ? `${medRec.height || player.height} ${f.unit || 'cm'}`
                  : '—'
                : medRec[f.key]
                ? `${medRec[f.key]}${f.unit ? ` ${f.unit}` : ''}`
                : '—',
          })),
          [180, 83, 9]
        );
      });
    });

    // Level 3: Sports Campaign Data (all campaigns)
    sportsList.forEach((sptRec, idx) => {
      const campLabel = ` (${sptRec.campaignCountry || '—'} · ${formatDisplayDate(sptRec.campaignDate)})`;
      SPORTS_GROUPS.forEach((group, gIdx) => {
        drawGridSection(
          gIdx === 0 && sportsList.length > 1
            ? `Level 3 · Sports #${sportsList.length - idx}${campLabel} · ${group.title}`
            : `Level 3 · ${group.title}${gIdx === 0 ? campLabel : ''}`,
          group.fields.map((f) => ({ label: f.label, value: sptRec[f.key] })),
          [67, 56, 202]
        );
      });
    });

    const safeName = (player.surnameFirstNameDobKey || player.idNo || 'player')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_|_$/g, '');
    doc.save(`${safeName}_profile.pdf`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#05583D] to-[#0B6B46] text-white px-6 py-5 sm:px-7 rounded-t-3xl flex items-start justify-between gap-4">
          <div>
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-slate-950 bg-amber-300 px-2.5 py-0.5 rounded-full mb-2">
              Full Player Profile
            </span>
            <h3 className="text-xl font-bold text-white">{player.surnameFirstNameDobKey}</h3>
            <p className="text-xs font-mono text-emerald-100 mt-0.5">ID No: {player.idNo}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          {/* Level 1: Candidate & Contact Data */}
          <div className="border border-emerald-200 rounded-2xl p-4 bg-gradient-to-br from-emerald-50/80 to-teal-50/50">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B6B46] mb-3">
              Level 1 · Candidate &amp; Contact Data
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">Surname</span>
                <span className="font-semibold text-slate-900">{player.surname}</span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">First Name</span>
                <span className="font-semibold text-slate-900">{player.firstName}</span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">Date of Birth</span>
                <span className="font-semibold text-slate-900">
                  {formatDisplayDate(player.dateOfBirth)}
                </span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">Country of Birth</span>
                <span className="font-semibold text-slate-900">{player.countryOfBirth || '—'}</span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">City of Birth</span>
                <span className="font-semibold text-slate-900">{player.cityOfBirth || '—'}</span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">Sex</span>
                <span className="font-semibold text-slate-900">{player.sex || '—'}</span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">Campaign Country</span>
                <span className="font-semibold text-slate-900">
                  {player.campaignCountry || medical?.campaignCountry || '—'}
                </span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">Campaign Date</span>
                <span className="font-semibold text-slate-900">
                  {formatDisplayDate(player.campaignDate || medical?.campaignDate)}
                </span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">Email Address</span>
                <span className="font-semibold text-slate-900">{player.emailAddress || '—'}</span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">Telephone</span>
                <span className="font-semibold text-slate-900">{player.telephone || '—'}</span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">Postal Address</span>
                <span className="font-semibold text-slate-900">{player.postalAddress || '—'}</span>
              </div>
              <div className="bg-white/90 border border-emerald-100 rounded-xl px-3 py-2">
                <span className="text-slate-500 block text-[10px]">Creation/Update Date</span>
                <span className="font-semibold text-slate-900">
                  {formatDisplayDate(player.creationUpdateDate)}
                </span>
              </div>
            </div>
          </div>

          {/* Campaign History */}
          {historyList.length > 0 && (
            <div className="bg-teal-50/70 border border-teal-200 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-teal-800">
                  {historyList.length === 1 ? 'Selected Campaign' : 'Campaign History'}
                </h4>
                {historyList.length > 1 && (
                  <span className="text-[11px] font-semibold text-teal-700 bg-white border border-teal-200 px-2.5 py-0.5 rounded-full">
                    {historyList.length} Attended
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                {historyList.map((entry, idx) => (
                  <div
                    key={entry.id || `${entry.campaignCountry}-${entry.campaignDate}-${idx}`}
                    className="bg-white/90 border border-teal-100 rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-teal-700 block">
                        {historyList.length === 1
                          ? 'Campaign'
                          : `Campaign #${historyList.length - idx}`}
                      </span>
                      <span className="font-bold text-slate-900">
                        {entry.campaignCountry || '—'}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-600 whitespace-nowrap">
                      {formatDisplayDate(entry.campaignDate)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Level 2: Medical Campaign Data */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Level 2 · Medical Campaign Data
                </h4>
                {medicalList.length > 1 && (
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full">
                    {medicalList.length} Records
                  </span>
                )}
              </div>
              {medicalList.length === 0 && onOpenMedical && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenMedical(player.id);
                  }}
                  className="inline-flex items-center gap-1.5 bg-[#0C5F42] hover:bg-[#094D35] text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <HeartPulse className="w-3.5 h-3.5" />
                  <span>Add Medical Data</span>
                </button>
              )}
            </div>

            {medicalList.length === 0 ? (
              <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-4">
                No medical campaign measurements recorded for this player yet.
              </p>
            ) : (
              <div className="space-y-4">
                {medicalList.map((medRec, idx) => (
                  <div
                    key={medRec.id || `${medRec.campaignCountry}-${medRec.campaignDate}-${idx}`}
                    className="space-y-3 border border-amber-200/80 bg-amber-50/20 rounded-2xl p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                        Medical Record #{medicalList.length - idx}
                      </span>
                      <span className="text-[11px] font-semibold text-amber-800 bg-amber-100/90 border border-amber-200 px-2.5 py-0.5 rounded-full">
                        {medRec.campaignCountry || '—'} · {formatDisplayDate(medRec.campaignDate)}
                      </span>
                    </div>

                    {MEDICAL_GROUPS.map((group) => (
                      <div
                        key={group.title}
                        className={`border rounded-2xl p-3.5 ${group.cardClass}`}
                      >
                        <div
                          className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 ${group.titleClass}`}
                        >
                          {group.title}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                          {group.fields.map((f) => (
                            <div
                              key={f.key}
                              className="bg-white/90 border border-white rounded-xl px-3 py-2 shadow-2xs"
                            >
                              <span className="text-slate-500 block text-[10px]">{f.label}</span>
                              <span className="font-bold text-slate-900">
                                {f.key === 'height'
                                  ? medRec.height || player.height
                                    ? `${medRec.height || player.height} ${f.unit || 'cm'}`
                                    : '—'
                                  : medRec[f.key]
                                  ? `${medRec[f.key]}${f.unit ? ` ${f.unit}` : ''}`
                                  : '—'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Level 3: Sports Campaign Data */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Level 3 · Sports Campaign Data
                </h4>
                {sportsList.length > 1 && (
                  <span className="text-[10px] font-bold text-indigo-800 bg-indigo-100 border border-indigo-200 px-2 py-0.5 rounded-full">
                    {sportsList.length} Records
                  </span>
                )}
              </div>
              {sportsList.length === 0 && onOpenSports && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSports(player.id);
                  }}
                  className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Add Sports Data</span>
                </button>
              )}
            </div>

            {sportsList.length === 0 ? (
              <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-4">
                No sports campaign measurements recorded for this player yet.
              </p>
            ) : (
              <div className="space-y-4">
                {sportsList.map((sptRec, idx) => (
                  <div
                    key={sptRec.id || `${sptRec.campaignCountry}-${sptRec.campaignDate}-${idx}`}
                    className="space-y-3 border border-indigo-200/80 bg-indigo-50/20 rounded-2xl p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-900">
                        Sports Record #{sportsList.length - idx}
                      </span>
                      <span className="text-[11px] font-semibold text-indigo-800 bg-indigo-100/90 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                        {sptRec.campaignCountry || '—'} · {formatDisplayDate(sptRec.campaignDate)}
                      </span>
                    </div>

                    {SPORTS_GROUPS.map((group) => (
                      <div
                        key={group.title}
                        className={`border rounded-2xl p-3.5 ${group.cardClass}`}
                      >
                        <div
                          className={`text-[11px] font-bold uppercase tracking-wider mb-2.5 ${group.titleClass}`}
                        >
                          {group.title}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                          {group.fields.map((f) => (
                            <div
                              key={f.key}
                              className="bg-white/90 border border-white rounded-xl px-3 py-2 shadow-2xs"
                            >
                              <span className="text-slate-500 block text-[10px]">{f.label}</span>
                              <span className="font-bold text-slate-900">
                                {sptRec[f.key] || '—'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-950 text-sm font-bold px-5 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Export PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="bg-[#0C5F42] hover:bg-[#094D35] text-white text-sm font-semibold px-5 py-2 rounded-xl cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
