import {
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Navigation,
  Radio,
  Users,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {
  Incident,
  IncidentStatus,
  NavSection,
  OperationalStage,
} from '../types/responder';
import {PriorityBadge, StatusBadge} from '../../shared/components/Badges';

interface IncidentDetailPanelProps {
  incident: Incident;
  onUpdateStatus: (
    id: string,
    payload: {
      status?: IncidentStatus;
      stage?: OperationalStage;
      fieldNotes?: string;
    },
  ) => Promise<void>;
  onNavigate: (section: NavSection, incidentId?: string) => void;
  saving?: boolean;
}

export function IncidentDetailPanel({
  incident,
  onUpdateStatus,
  onNavigate,
  saving = false,
}: IncidentDetailPanelProps) {
  const [noteDraft, setNoteDraft] = useState(incident.fieldNotes);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setNoteDraft(incident.fieldNotes);
    setSavedNotice(false);
  }, [incident.id, incident.fieldNotes]);

  const handleAction = async (payload: {
    status?: IncidentStatus;
    stage?: OperationalStage;
    fieldNotes?: string;
  }) => {
    await onUpdateStatus(incident.id, {
      ...payload,
      fieldNotes: noteDraft,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex flex-col justify-between h-full">
      <div className="space-y-3.5">
        {/* Top ID + Priority + Status */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-bold text-[#60A5FA] tracking-wide">
              {incident.id}
            </span>
            <PriorityBadge priority={incident.priority} />
          </div>
          <StatusBadge status={incident.status} />
        </div>

        {/* Title & Meta */}
        <div>
          <h3 className="text-[16px] font-bold text-white leading-snug">
            {incident.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
            <span>Reported {incident.reportedAgo} by Local Authority</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-slate-300">
              <Users className="w-3 h-3 text-[#3B9BFF]" />
              Affected: ~{incident.affectedResidents} residents
            </span>
          </div>
        </div>

        {/* Location & Sector inset box */}
        <div className="rounded-lg bg-[#0A1424] border border-[#1A2B45] p-3 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#3B9BFF]" />
              Location & Sector
            </span>
            <span className="text-[11px] font-mono text-[#60A5FA]">
              {incident.coordinates}
            </span>
          </div>
          <div className="text-[12px] text-slate-200 font-medium">
            {incident.location} • High-priority response perimeter
          </div>
        </div>

        {/* Incident Brief & Field Notes */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Incident Brief & Logistics
            </span>
            <span className="text-[10px] font-medium text-amber-400">
              Dispatcher Priority Alert
            </span>
          </div>
          <p className="text-[12px] text-slate-300 leading-relaxed">
            {incident.brief}
          </p>
          <textarea
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            rows={3}
            placeholder="Enter field telemetry or unit dispatch notes..."
            className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none px-3 py-2 text-[12px] text-slate-200 placeholder:text-slate-500 resize-none"
          />
        </div>

        {/* Assigned Team strip */}
        <div className="rounded-lg bg-[#0A1424] border border-[#1A2B45] px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px]">
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Assigned:</span>
            <span className="font-semibold text-white">
              {incident.assignedTeam}
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            Stage: <span className="text-[#60A5FA]">{incident.stage}</span>
          </span>
        </div>
      </div>

      {/* 2x2 Action Buttons */}
      <div className="mt-4 pt-3 border-t border-[#1A2B45] space-y-2">
        {savedNotice && (
          <div className="text-[11px] text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Incident dispatch state synced with NestJS server.
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              handleAction({status: 'Acknowledged', stage: 'Acknowledged'})
            }
            className="px-3 py-2 rounded-lg bg-[#1D7DFA] hover:bg-[#166FE0] disabled:opacity-50 text-white text-[12px] font-semibold transition-colors cursor-pointer"
          >
            Acknowledge Incident
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              handleAction({status: 'In Progress', stage: 'En Route'})
            }
            className="px-3 py-2 rounded-lg bg-[#11223B] hover:bg-[#183154] border border-[#233D63] text-slate-200 text-[12px] font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5 text-[#3B9BFF]" />
            Mark Dispatched
          </button>
          <button
            type="button"
            onClick={() => onNavigate('progress', incident.id)}
            className="px-3 py-2 rounded-lg bg-[#0B1627] hover:bg-[#13243E] border border-[#1D304D] text-slate-200 text-[12px] font-medium transition-colors cursor-pointer"
          >
            Update Progress
          </button>
          <button
            type="button"
            onClick={() => onNavigate('reports', incident.id)}
            className="px-3 py-2 rounded-lg bg-[#0B1627] hover:bg-[#13243E] border border-[#1D304D] text-slate-200 text-[12px] font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ClipboardCheck className="w-3.5 h-3.5 text-emerald-400" />
            Submit Resolution
          </button>
        </div>
      </div>
    </div>
  );
}
