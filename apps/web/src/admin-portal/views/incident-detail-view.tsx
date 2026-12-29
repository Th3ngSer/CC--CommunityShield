'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { ArrowLeft, CircleCheck, CircleX, MapPin, Users } from 'lucide-react';

import { AdminPageActions } from '../components/admin-header';
import { AssignResponderPanel } from '../components/assign-responder-panel';
import { CambodiaNationalMap } from '../components/cambodia-national-map';
import { PriorityBadge, StatusBadge, statusLabel } from '../components/status-badge';
import { VerifyRejectPanel } from '../components/verify-reject-panel';
import { useIncident } from '../hooks/use-incidents';
import type { AdminIncident } from '../types/types';

interface IncidentDetailViewProps {
  id: string;
}

const cardClass = 'rounded-xl border border-slate-200 bg-white';

function formatDateTime(value: string) {
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function IncidentDetailView({ id }: IncidentDetailViewProps) {
  const { incident, loading, error, verify, reject, assign } = useIncident(id);
  const [busy, setBusy] = useState(false);

  const runAction = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <AdminPageActions>
        <Link
          href="/admin/incidents"
          className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[12px] font-medium text-slate-800 no-underline hover:bg-slate-100 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to incidents
        </Link>
      </AdminPageActions>

      {loading && <p className="text-[12px] text-slate-500">Loading incident...</p>}
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
          {error}
        </p>
      )}

      {incident && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Left: report + map */}
          <div className="min-w-0 space-y-4 lg:col-span-2">
            <section className={`${cardClass} overflow-hidden`}>
              <div className="space-y-2 border-b border-slate-200 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[12px] text-blue-600">{incident.id}</span>
                  <PriorityBadge priority={incident.priority} />
                  <StatusBadge status={incident.status} />
                </div>
                <h2 className="text-[20px] font-bold leading-tight text-slate-900">
                  {incident.title}
                </h2>
              </div>

              <dl className="m-0 grid grid-cols-1 gap-3 px-5 pb-5 pt-4 sm:grid-cols-2 xl:grid-cols-4">
                <Fact label="Type" value={incident.type} />
                <Fact
                  label="Location"
                  value={incident.province || incident.location}
                  hint={incident.province ? incident.location : undefined}
                />
                <Fact label="Reported by" value={incident.reporterName} />
                <Fact label="Reported at" value={formatDateTime(incident.reportedAt)} />
                <div className="sm:col-span-2 xl:col-span-4">
                  <Fact label="Description" value={incident.description} />
                </div>
              </dl>

              {incident.rejectionReason && (
                <div className="mx-5 mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-red-700">
                    Rejection reason
                  </p>
                  <p className="mt-1 text-[13px] text-red-100">{incident.rejectionReason}</p>
                </div>
              )}
            </section>

            <section className={`${cardClass} space-y-3 p-5`}>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <div>
                  <h3 className="text-[14px] font-bold text-slate-900">Incident Location</h3>
                  <p className="text-[11px] text-slate-500">
                    {[incident.location, incident.province].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>
              <CambodiaNationalMap
                incidents={[incident]}
                selectedId={incident.id}
                heightClass="h-[320px]"
              />
            </section>
          </div>

          {/* Right: decision + timeline */}
          <div className="min-w-0 space-y-4">
            {incident.status === 'SUBMITTED' ? (
              <VerifyRejectPanel
                disabled={busy}
                onVerify={() => void runAction(verify)}
                onReject={(reason) => void runAction(() => reject(reason))}
              />
            ) : (
              <DecisionSummary incident={incident} />
            )}

            {incident.status === 'VERIFIED' ? (
              <AssignResponderPanel
                disabled={busy}
                onAssign={(responder) => void runAction(() => assign(responder))}
              />
            ) : (
              <section className={`${cardClass} space-y-3 p-5`}>
                <h3 className="text-[14px] font-bold text-slate-900">Response</h3>
                <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
                  <Users className="h-4 w-4 shrink-0 text-slate-500" />
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-500">Assigned team</p>
                    <p
                      className={`truncate text-[13px] font-medium ${
                        incident.assignedTeam ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {incident.assignedTeam ?? 'Unassigned'}
                    </p>
                  </div>
                </div>
                {incident.status === 'SUBMITTED' && (
                  <p className="text-[11px] text-slate-500">
                    Verify the report before assigning a responder.
                  </p>
                )}
              </section>
            )}

            <section className={`${cardClass} space-y-4 p-5`}>
              <h3 className="text-[14px] font-bold text-slate-900">Report Timeline</h3>
              <ol className="relative space-y-4 border-l border-slate-200 pl-5">
                <TimelineItem
                  dotClass="bg-[#3B9BFF]"
                  title="Report submitted"
                  detail={`${incident.reporterName} · ${formatDateTime(incident.reportedAt)}`}
                />
                {incident.status !== 'SUBMITTED' && (
                  <TimelineItem
                    dotClass={incident.status === 'REJECTED' ? 'bg-red-500' : 'bg-emerald-500'}
                    title={`Current status: ${statusLabel(incident.status)}`}
                    detail="Set by an administrator"
                  />
                )}
                {incident.assignedTeam && (
                  <TimelineItem
                    dotClass="bg-[#3B9BFF]"
                    title={`Assigned to ${incident.assignedTeam}`}
                    detail="Assigned by an administrator"
                  />
                )}
                {incident.status === 'VERIFIED' && (
                  <TimelineItem
                    dotClass="bg-amber-500"
                    title="Awaiting assignment"
                    detail="An administrator needs to assign a responder team."
                  />
                )}
                {incident.status === 'SUBMITTED' && (
                  <TimelineItem
                    dotClass="bg-amber-500"
                    title="Awaiting verification"
                    detail="An administrator needs to verify or reject this report."
                  />
                )}
              </ol>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

function Fact({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="h-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{label}</dt>
      <dd className="m-0 mt-1 text-[12px] leading-relaxed text-slate-800">{value}</dd>
      {hint && <dd className="m-0 text-[11px] text-slate-500">{hint}</dd>}
    </div>
  );
}

function DecisionSummary({ incident }: { incident: AdminIncident }) {
  const rejected = incident.status === 'REJECTED';
  const Icon = rejected ? CircleX : CircleCheck;

  return (
    <section className={`${cardClass} space-y-3 p-5`}>
      <h3 className="text-[14px] font-bold text-slate-900">Verification</h3>
      <div
        className={`flex items-start gap-3 rounded-lg border px-3 py-3 ${
          rejected
            ? 'border-red-200 bg-red-50 text-red-700'
            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
        }`}
      >
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="text-[13px] font-semibold">
            {rejected ? 'Report rejected' : 'Report verified'}
          </p>
          <p className="mt-0.5 text-[12px] text-slate-700">
            {rejected
              ? 'This report was rejected and will not be dispatched.'
              : `Status is now ${statusLabel(incident.status)}.`}
          </p>
        </div>
      </div>
    </section>
  );
}

function TimelineItem({
  dotClass,
  title,
  detail,
}: {
  dotClass: string;
  title: string;
  detail: ReactNode;
}) {
  return (
    <li className="relative">
      <span
        className={`absolute -left-6.25 top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white ${dotClass}`}
      />
      <p className="text-[12.5px] font-medium text-slate-900">{title}</p>
      <p className="mt-0.5 text-[11px] text-slate-500">{detail}</p>
    </li>
  );
}
