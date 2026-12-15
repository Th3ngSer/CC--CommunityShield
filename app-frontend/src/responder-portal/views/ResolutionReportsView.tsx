import {
  Camera,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  Send,
  X,
} from 'lucide-react';
import {useEffect, useState, type ChangeEvent, type FormEvent} from 'react';
import type {Incident, ResolutionReport} from '../types/responder';
import {StatusBadge} from '../../shared/components/Badges';

interface ResolutionReportsViewProps {
  incidents: Incident[];
  reports: ResolutionReport[];
  selectedIncidentId: string;
  onCreateReport: (payload: {
    incidentId: string;
    finalStatus: string;
    peopleEvacuated: number;
    medicalCasesAssisted: number;
    damagedInfrastructure: number;
    summary: string;
    followUpNotes: string;
    photoName?: string;
  }) => Promise<void>;
  saving: boolean;
}

export function ResolutionReportsView({
  incidents,
  reports,
  selectedIncidentId,
  onCreateReport,
  saving,
}: ResolutionReportsViewProps) {
  const [incidentId, setIncidentId] = useState(selectedIncidentId);
  const [finalStatus, setFinalStatus] = useState('Resolved — All Clear');
  const [peopleEvacuated, setPeopleEvacuated] = useState('340');
  const [medicalCasesAssisted, setMedicalCasesAssisted] = useState('8');
  const [damagedInfrastructure, setDamagedInfrastructure] = useState('3');
  const [summary, setSummary] = useState(
    'Evacuated affected riverside households to Sangkae District Shelter using twin rescue boats and established temporary flood barriers along Zone 4 embankment.',
  );
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [photoName, setPhotoName] = useState<string | undefined>(undefined);
  const [confirmed, setConfirmed] = useState(true);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [viewingReport, setViewingReport] = useState<ResolutionReport | null>(
    null,
  );

  useEffect(() => {
    setIncidentId(selectedIncidentId);
  }, [selectedIncidentId]);

  const pendingReviewCount = reports.filter(
    (r) => r.reviewStatus === 'Pending Review',
  ).length;

  const handlePhotoPick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoName(file.name);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!confirmed || !summary.trim()) return;
    await onCreateReport({
      incidentId,
      finalStatus,
      peopleEvacuated: Number(peopleEvacuated) || 0,
      medicalCasesAssisted: Number(medicalCasesAssisted) || 0,
      damagedInfrastructure: Number(damagedInfrastructure) || 0,
      summary: summary.trim(),
      followUpNotes:
        followUpNotes.trim() || 'No outstanding post-operation hazards.',
      photoName,
    });
    setFollowUpNotes('');
    setPhotoName(undefined);
    setSubmittedOk(true);
    setTimeout(() => setSubmittedOk(false), 3000);
  };

  return (
    <div className="space-y-4">
      {/* Top 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[12px] text-slate-400">
              Reports Submitted (30d)
            </div>
            <div className="text-[26px] font-bold text-white mt-1">
              {11 + reports.length}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-400">
            <FileCheck2 className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[12px] text-slate-400">Pending Review</div>
            <div className="text-[26px] font-bold text-amber-400 mt-1">
              {pendingReviewCount}
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[12px] text-slate-400">
              Avg Resolution Time
            </div>
            <div className="text-[26px] font-bold text-[#60A5FA] mt-1">
              3h 42m
            </div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#15315B] border border-[#2589F5]/35 flex items-center justify-center text-[#3B9BFF]">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Submit Resolution Report Form */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-7 bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-white">
                Submit Resolution Report
              </h2>
              <p className="text-[11px] text-slate-400">
                Complete post-incident verification log for regional NCDM QA
                review.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-[#132948] border border-[#2589F5]/35 text-[10px] font-semibold text-[#60A5FA]">
              Draft Auto-Saved
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Target Incident
              </label>
              <select
                value={incidentId}
                onChange={(e) => setIncidentId(e.target.value)}
                className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none px-3 py-2 text-[12px] text-slate-200"
              >
                {incidents.map((inc) => (
                  <option key={inc.id} value={inc.id}>
                    {inc.id} — {inc.emergencyType}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Final Incident Status
              </label>
              <select
                value={finalStatus}
                onChange={(e) => setFinalStatus(e.target.value)}
                className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none px-3 py-2 text-[12px] text-slate-200"
              >
                <option value="Resolved — All Clear">
                  Resolved — All Clear
                </option>
                <option value="Partially Contained">Partially Contained</option>
                <option value="Handed Over to District Authority">
                  Handed Over to District Authority
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                People Evacuated
              </label>
              <input
                type="number"
                min={0}
                value={peopleEvacuated}
                onChange={(e) => setPeopleEvacuated(e.target.value)}
                className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none px-3 py-2 text-[12px] text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Medical Cases Assisted
              </label>
              <input
                type="number"
                min={0}
                value={medicalCasesAssisted}
                onChange={(e) => setMedicalCasesAssisted(e.target.value)}
                className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none px-3 py-2 text-[12px] text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Damaged Roads / Bridges
              </label>
              <input
                type="number"
                min={0}
                value={damagedInfrastructure}
                onChange={(e) => setDamagedInfrastructure(e.target.value)}
                className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none px-3 py-2 text-[12px] text-white"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Resolution Summary & Actions Taken
            </label>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none px-3 py-2 text-[12px] text-slate-200 resize-none"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Field Notes / Follow-up Recommendations
              </label>
              <label className="text-[11px] font-medium text-[#60A5FA] hover:text-white flex items-center gap-1 cursor-pointer">
                <Camera className="w-3.5 h-3.5" />
                <span>{photoName ? photoName : 'Attach Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoPick}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={3}
              value={followUpNotes}
              onChange={(e) => setFollowUpNotes(e.target.value)}
              placeholder="Document structural monitoring needs, supply replenishment, or shelter handover notes..."
              className="w-full rounded-lg bg-[#0A1424] border border-[#1D304D] focus:border-[#2589F5] focus:outline-none px-3 py-2 text-[12px] text-slate-200 placeholder:text-slate-500 resize-none"
            />
          </div>

          {submittedOk && (
            <div className="text-[12px] text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Resolution report submitted and logged via NestJS API.
            </div>
          )}

          <div className="pt-2 border-t border-[#1A2B45] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setConfirmed((v) => !v)}
              className="flex items-center gap-2 text-[12px] text-slate-300 cursor-pointer"
            >
              <span
                className={`w-4 h-4 rounded flex items-center justify-center border ${
                  confirmed
                    ? 'bg-[#1D7DFA] border-[#2589F5] text-white'
                    : 'bg-[#0A1424] border-[#294166]'
                }`}
              >
                {confirmed && <Check className="w-3 h-3" />}
              </span>
              <span>I confirm all impact numbers & field logs are verified</span>
            </button>

            <button
              type="submit"
              disabled={saving || !confirmed}
              className="px-4 py-2 rounded-lg bg-[#1D7DFA] hover:bg-[#166FE0] disabled:opacity-50 text-white text-[12px] font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Submit Resolution Report
            </button>
          </div>
        </form>

        {/* Right: Submitted Reports List */}
        <div className="xl:col-span-5 bg-[#0F1D32] border border-[#1D304D] rounded-xl p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15px] font-bold text-white">
              Submitted Reports
            </h2>
            <span className="text-[11px] text-slate-400">
              Showing {reports.length} logs
            </span>
          </div>

          <div className="space-y-3 overflow-y-auto flex-1 pr-0.5">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="p-3.5 rounded-xl bg-[#0A1424] border border-[#1A2B45] hover:border-[#2589F5]/45 transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#60A5FA]">
                    {rep.id} • {rep.incidentId}
                  </span>
                  <StatusBadge status={rep.reviewStatus} />
                </div>
                <div className="text-[13px] font-bold text-white">
                  {rep.emergencyType}
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2">
                  {rep.summary}
                </p>
                <div className="pt-1 flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">
                    {rep.date} • {rep.submittedBy}
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewingReport(rep)}
                    className="font-medium text-[#60A5FA] hover:text-white cursor-pointer"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Report Detail Modal */}
      {viewingReport && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#0F1D32] border border-[#1D304D] rounded-xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold text-[#60A5FA]">
                  {viewingReport.id} • {viewingReport.incidentId}
                </div>
                <h3 className="text-[16px] font-bold text-white">
                  {viewingReport.emergencyType}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingReport(null)}
                className="p-1.5 rounded-lg bg-[#0A1424] border border-[#1D304D] text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-lg bg-[#0A1424] border border-[#1A2B45] p-2.5">
                <div className="text-[10px] text-slate-400">Evacuated</div>
                <div className="text-[16px] font-bold text-white">
                  {viewingReport.peopleEvacuated}
                </div>
              </div>
              <div className="rounded-lg bg-[#0A1424] border border-[#1A2B45] p-2.5">
                <div className="text-[10px] text-slate-400">Medical</div>
                <div className="text-[16px] font-bold text-white">
                  {viewingReport.medicalCasesAssisted}
                </div>
              </div>
              <div className="rounded-lg bg-[#0A1424] border border-[#1A2B45] p-2.5">
                <div className="text-[10px] text-slate-400">Damaged Sites</div>
                <div className="text-[16px] font-bold text-white">
                  {viewingReport.damagedInfrastructure}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Summary
              </div>
              <p className="text-[12px] text-slate-200 leading-relaxed">
                {viewingReport.summary}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Follow-Up Notes
              </div>
              <p className="text-[12px] text-slate-300">
                {viewingReport.followUpNotes}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#1A2B45]">
              <StatusBadge status={viewingReport.reviewStatus} />
              <button
                type="button"
                onClick={() => setViewingReport(null)}
                className="px-3 py-1.5 rounded-lg bg-[#1D7DFA] text-white text-[12px] font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
