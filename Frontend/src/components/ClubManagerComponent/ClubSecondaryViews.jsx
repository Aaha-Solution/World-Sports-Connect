import { PlaySquare, TrendingUp, Users, Settings, Building2, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { formatRelativeTime } from '../../utils/clubUtils';

export function VideoLibraryView({ players, onViewPlayer }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
      <div>
        <h2 className="text-base font-bold text-slate-900">Scouting Video Library</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Match clips and trial reels linked to verified player profiles.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {players.slice(0, 6).map((p) => (
          <div
            key={p.id}
            onClick={() => onViewPlayer(p)}
            className="rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
          >
            <div className="h-32 bg-gradient-to-br from-[#042C1F] to-[#0B5E42] flex items-center justify-center relative">
              <div className="w-11 h-11 rounded-full bg-white/15 group-hover:bg-[#34D399] group-hover:text-[#042C1F] text-white flex items-center justify-center transition-colors">
                <PlaySquare className="w-5 h-5" />
              </div>
              <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/50 text-white text-[10px] font-semibold">
                Trial Reel
              </span>
            </div>
            <div className="p-3.5">
              <div className="text-sm font-bold text-slate-900">
                {p.firstName} {p.surname}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {p.countryOfBirth || p.campaignCountry || 'International'} • {p.idNo}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ScoutingReportsView({ activities }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
      <div className="flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-emerald-600" />
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Scouting Reports & Activity Log
          </h2>
          <p className="text-xs text-slate-500">
            Complete audit trail of your club&apos;s scouting activity.
          </p>
        </div>
      </div>

      {activities.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
          No scouting activity logged yet.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {activities.map((act) => (
            <div key={act.id} className="py-3 flex items-center justify-between gap-4 text-xs">
              <div>
                <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold uppercase text-[10px] mr-2">
                  {act.type}
                </span>
                <span className="font-medium text-slate-800">{act.description}</span>
              </div>
              <span className="text-slate-400 shrink-0">
                {formatRelativeTime(act.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export function RequestsContactsView({ authUser }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-emerald-600" />
        <h2 className="text-base font-bold text-slate-900">Requests & Contacts</h2>
      </div>
      <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
        Direct trial invitations and academy contact requests for{' '}
        <strong>{authUser.clubOrOrganization || authUser.fullName}</strong> can be
        coordinated through the Global Sports Talent scouting desk. Open any player
        profile to export their official PDF dossier.
      </p>
    </section>
  );
}

export function ClubSettingsView({ authUser }) {
  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5 max-w-2xl">
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-emerald-600" />
        <h2 className="text-base font-bold text-slate-900">Club Account Settings</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
          <div className="text-slate-400 font-medium flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" />
            <span>Club / Organization</span>
          </div>
          <div className="text-sm font-bold text-slate-900 mt-1">
            {authUser.clubOrOrganization || authUser.fullName}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
          <div className="text-slate-400 font-medium flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" />
            <span>Account Email</span>
          </div>
          <div className="text-sm font-bold text-slate-900 mt-1">{authUser.email}</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
          <div className="text-slate-400 font-medium flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>Country</span>
          </div>
          <div className="text-sm font-bold text-slate-900 mt-1">
            {authUser.country || 'Not specified'}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200/70">
          <div className="text-emerald-700 font-medium flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Role & Access</span>
          </div>
          <div className="text-sm font-bold text-emerald-900 mt-1 uppercase">
            {authUser.role}
          </div>
        </div>
      </div>
    </section>
  );
}
