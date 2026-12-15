import {Check, CheckCircle2, Circle, Clock, ShieldCheck} from 'lucide-react';
import {useEffect, useState} from 'react';
import type {
  Incident,
  IncidentStatus,
  OperationalStage,
} from '../types/responder';
import {PriorityBadge, StatusBadge} from '../../shared/components/Badges';

interface ResponseProgressViewProps {
  incidents: Incident[];
  selectedIncidentId: string;
  onSelectIncident: (id: string) => void;
  onUpdateIncidentStatus: (
    id: string,
    payload: {
      status?: IncidentStatus;
      stage?: OperationalStage;
      fieldNotes?: string;
    },
  ) => Promise<void>;
  onToggleChecklist: (id: string, checklistId: string) => Promise<void>;
  saving: boolean;
}

const STAGE_ACTIONS: OperationalStage[] = [
  'Acknowledged',
  'En Route',
  'Arrived at Scene',
  'Responding',
];

export function ResponseProgressView({
  incidents,
  selectedIncidentId,
  onSelectIncident,
  onUpdateIncidentStatus,
  onToggleChecklist,
  saving,
}: ResponseProgressViewProps) {
  const missionTabs = incidents.slice(0, 3);
  const selected =
    incidents.find((i) => i.id === selectedIncidentId) ?? incidents[0];

  const [pendingStage, setPendingStage] = useState<OperationalStage>(
    selected.stage,
  );
  const [noteInput, setNoteInput] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    setPendingStage(selected.stage);
    setNoteInput('');
    setSavedBanner(false);
  }, [selected.id, selected.stage]);

  const handleSaveStage = async (overrideStage?: OperationalStage) => {
    const stageToSave = overrideStage ?? pendingStage;
    await onUpdateIncidentStatus(selected.id, {
      stage: stageToSave,
      fieldNotes: noteInput.trim() || selected.fieldNotes,
    });
    setNoteInput('');
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="space-y-4">
      {/* Top 3 Incident Switcher Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {missionTabs.map((inc) => {
          const active = inc.id === selected.id;
          return (
            <button
              key={inc.id}
              type="button"
              onClick={() => onSelectIncident(inc.id)}
              className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#122645] border-[#2589F5]'
                  : 'bg-[#0F1D32] border-[#1D304D] hover:border-[#2C4770]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-bold text-[#60A5FA]">
                    {inc.id}
                  </span>
                  <PriorityBadge priority={inc.priority} />
                </div>
                <StatusBadge status={inc.status} />
              </div>
              <div className="mt-1.5 text-[13px] font-semibold text-white truncate">
                {inc.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Content */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Operational Timeline */}
        <div className="xl:col-span-7 bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-[16px] font-bold text-white">
                Operational Timeline — {selected.id}
              </h2>
              <p className="text-[11px] text-slate-400">
                Real-time dispatch lifecycle tracked by NCDM Command &{' '}
                {selected.assignedTeam}.
              </p>
            </div>
            <StatusBadge status={selected.status} />
          </div>

          <div className="space-y-3">
            {selected.timeline.map((step) => {
              const isDone = step.state === 'completed';
              const isCurrent = step.state === 'current';
              return (
                <div
                  key={step.stage}
                  className={`p-3.5 rounded-xl border transition-colors ${
                    isCurrent
                      ? 'bg-[#12294A] border-[#2589F5]'
                      : isDone
                        ? 'bg-[#0B1729] border-[#1E3352]'
                        : 'bg-[#0A1424] border-[#16253C]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : isCurrent ? (
                          <div className="w-5 h-5 rounded-full bg-[#2589F5] flex items-center justify-center">
                            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                          </div>
                        ) : (
                          <Circle className="w-5 h-5 text-slate-600" />
                        )}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[13px] font-semibold ${
                              isDone
                                ? 'text-emerald-300'
                                : isCurrent
                                  ? 'text-white'
                                  : 'text-slate-400'
                            }`}
                          >
                            {step.stage}
                          </span>
                          {isCurrent && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#1D7DFA]/25 text-[#60A5FA] border border-[#2589F5]/40">
                              Current Stage
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-slate-400 mt-0.5">
                          {step.description}
                        </p>
                      </div>
                    </div>

                    <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3" />
                      {step.timestamp ?? '—'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Update Response Stage + Impact Verification Checklists */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 space-y-3.5">
            <div>
              <h2 className="text-[15px] font-bold text-white">
                Update Response Stage
              </h2>
              <p className="text-[11px] text-slate-400">
                Select operational milestone and submit field telemetry notes.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {STAGE_ACTIONS.map((stage) => {
                const active = pendingStage === stage;
                return (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setPendingStage(stage)}
                    className={`px-3 py-2 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#143059] border-[#2589F5] text-white'
                        : 'bg-[#0A1424] border-[#1D304D] text-slate-300 hover:text-white'
                    }`}
                  >
                    {stage}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveStage('Completed')}
              className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-[12px] font-semibold transition-colors cursor-pointer"
            >
              Mark as Completed
            </button>

            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Field Response Notes
              </div>
              <div className="rounded-lg bg-[#0A1424] border border-[#1A2B45] p-3 text-[12px] text-slate-300 leading-relaxed">
                {selected.fieldNotes}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Add Field Update Note
              </div>
              <textarea
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                rows={3}
                placeholder="Log water depth, evacuation count, or road condition updates..."
                className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none px-3 py-2 text-[12px] text-slate-200 placeholder:text-slate-500 resize-none"
              />
            </div>

            {savedBanner && (
              <div className="text-[11px] text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Stage and field note saved to NestJS backend.
              </div>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveStage()}
              className="w-full py-2.5 rounded-lg bg-[#1D7DFA] hover:bg-[#166FE0] disabled:opacity-50 text-white text-[12px] font-semibold transition-colors cursor-pointer"
            >
              Save Progress Update
            </button>
          </div>

          {/* Impact Verification Checklists */}
          <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 space-y-3">
            <h3 className="text-[14px] font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#3B9BFF]" />
              Impact Verification Checklists
            </h3>
            <div className="space-y-2">
              {selected.checklists.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleChecklist(selected.id, item.id)}
                  className="w-full flex items-center gap-2.5 p-2.5 rounded-lg bg-[#0A1424] border border-[#1A2B45] hover:border-[#2589F5]/45 text-left transition-colors cursor-pointer"
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                      item.checked
                        ? 'bg-[#1D7DFA] border-[#2589F5] text-white'
                        : 'bg-[#070E1A] border-[#294166]'
                    }`}
                  >
                    {item.checked && <Check className="w-3 h-3" />}
                  </span>
                  <span
                    className={`text-[12px] ${
                      item.checked ? 'text-slate-200' : 'text-slate-400'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
