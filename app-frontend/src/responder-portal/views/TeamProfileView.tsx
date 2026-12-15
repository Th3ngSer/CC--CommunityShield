import {CheckCircle2, Radio, Shield, Truck} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {TeamAvailability, TeamProfile} from '../types/responder';
import {StatusBadge} from '../../shared/components/Badges';

interface TeamProfileViewProps {
  team: TeamProfile;
  onUpdateAvailability: (availability: TeamAvailability) => Promise<void>;
  saving: boolean;
}

export function TeamProfileView({
  team,
  onUpdateAvailability,
  saving,
}: TeamProfileViewProps) {
  const [draftStatus, setDraftStatus] = useState<TeamAvailability>(
    team.availability,
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraftStatus(team.availability);
  }, [team.availability]);

  const handleSaveStatus = async () => {
    await onUpdateAvailability(draftStatus);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-4">
      {/* Hero Banner Card */}
      <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#15315B] border-2 border-[#2589F5]/60 flex items-center justify-center text-[#60A5FA] shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-[#1D7DFA]/20 border border-[#2589F5]/40 text-[#60A5FA] text-[10px] font-bold">
                {team.id}
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 text-[10px] font-semibold">
                {team.availability}
              </span>
            </div>
            <h2 className="text-[18px] font-bold text-white mt-1">
              {team.name}
            </h2>
            <p className="text-[12px] text-slate-400">
              {team.sector} • {team.unitType} • Leader: {team.leader}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={draftStatus}
            onChange={(e) => setDraftStatus(e.target.value as TeamAvailability)}
            className="rounded-lg bg-[#0A1424] border border-[#1D304D] px-3 py-2 text-[12px] text-slate-200 focus:outline-none focus:border-[#2589F5]"
          >
            <option value="On-Duty • Deployed">On-Duty • Deployed</option>
            <option value="Available">Available</option>
            <option value="On-Mission">On-Mission</option>
            <option value="Off-Duty">Off-Duty</option>
          </select>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveStatus}
            className="px-4 py-2 rounded-lg bg-[#1D7DFA] hover:bg-[#166FE0] disabled:opacity-50 text-white text-[12px] font-semibold cursor-pointer"
          >
            Update Unit Status
          </button>
          {savedNotice && (
            <span className="text-[11px] text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Updated
            </span>
          )}
        </div>
      </div>

      {/* Main Split Content */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Squad Roster */}
        <div className="xl:col-span-7 bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[15px] font-bold text-white">Squad Roster</h3>
            <span className="text-[11px] font-semibold text-emerald-400">
              {team.members.length} Active Members
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1A2B45] text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-2">Member</th>
                  <th className="py-2 px-2">Role & Specialty</th>
                  <th className="py-2 px-2">Contact</th>
                  <th className="py-2 pl-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#17263E] text-[12px]">
                {team.members.map((member) => (
                  <tr key={member.id} className="hover:bg-[#13243E]/60">
                    <td className="py-3 pr-2 font-semibold text-white whitespace-nowrap">
                      {member.name}
                    </td>
                    <td className="py-3 px-2 text-slate-300">
                      <span className="text-slate-200 font-medium">
                        {member.role}
                      </span>{' '}
                      <span className="text-slate-400">
                        — {member.specialty}
                      </span>
                    </td>
                    <td className="py-3 px-2 font-mono text-[11px] text-slate-300 whitespace-nowrap">
                      {member.contact}
                    </td>
                    <td className="py-3 pl-2 text-right">
                      <StatusBadge status={member.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Assigned Vehicles & Gear + Base Station */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#3B9BFF]" />
                Assigned Vehicles & Gear
              </h3>
              <span className="text-[11px] font-semibold text-[#60A5FA]">
                {team.assets.length} Assets
              </span>
            </div>

            <div className="space-y-2.5">
              {team.assets.map((asset) => (
                <div
                  key={asset.id}
                  className="p-3 rounded-lg bg-[#0A1424] border border-[#1A2B45] flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-[13px] font-semibold text-white">
                      {asset.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {asset.detail}
                    </div>
                  </div>
                  <StatusBadge status={asset.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 sm:p-5 space-y-2.5">
            <h3 className="text-[14px] font-bold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-400" />
              Base Station & Telemetry
            </h3>
            <div className="space-y-2 text-[12px]">
              <div className="flex items-center justify-between py-1 border-b border-[#17263E]">
                <span className="text-slate-400">Assigned Zone</span>
                <span className="font-semibold text-white">
                  Battambang Sector 4
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[#17263E]">
                <span className="text-slate-400">Radio Frequency</span>
                <span className="font-mono font-semibold text-[#60A5FA]">
                  {team.radioFrequency}
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400">GPS Telemetry</span>
                <span className="font-semibold text-emerald-400">
                  {team.gpsSync}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
