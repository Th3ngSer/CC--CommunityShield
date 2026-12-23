'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Eye, MoreHorizontal, ShieldCheck, UserCheck, X } from 'lucide-react';

import { AssignResponderPanel } from './assign-responder-panel';
import { PriorityBadge, StatusBadge } from './status-badge';
import type { AdminIncident, Responder } from '../types/types';

interface IncidentTableProps {
  incidents: AdminIncident[];
  onVerify?: (id: string) => void;
  onReject?: (id: string, reason: string) => void;
  onAssign?: (id: string, responder: Responder) => void;
  busyId?: string | null;
}

export function formatReportedAt(value: string) {
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Compact table timestamp, e.g. "Dec 09, 19:12".
function formatTableDate(value: string) {
  const date = new Date(value);
  const day = date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return `${day}, ${time}`;
}

const headClass = 'px-3 py-3 font-medium';

const menuItemClass =
  'flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12px] no-underline disabled:cursor-not-allowed disabled:opacity-50';

// Fixed-position so the menu is not clipped by the table's horizontal scroll container.
interface OpenMenu {
  incident: AdminIncident;
  top: number;
  right: number;
}

export function IncidentTable({
  incidents,
  onVerify,
  onReject,
  onAssign,
  busyId,
}: IncidentTableProps) {
  const [menu, setMenu] = useState<OpenMenu | null>(null);
  const [rejecting, setRejecting] = useState<AdminIncident | null>(null);
  const [assigning, setAssigning] = useState<AdminIncident | null>(null);
  const [reason, setReason] = useState('');

  // A fixed menu would drift away from its row, so close it on scroll or resize.
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [menu]);

  function openMenu(incident: AdminIncident, button: HTMLElement) {
    const rect = button.getBoundingClientRect();
    setMenu({ incident, top: rect.bottom + 4, right: window.innerWidth - rect.right });
  }

  function confirmReject() {
    const trimmed = reason.trim();
    if (!rejecting || !trimmed || !onReject) return;
    onReject(rejecting.id, trimmed);
    setRejecting(null);
    setReason('');
  }

  if (incidents.length === 0) {
    return (
      <div className="p-10 text-center">
        <p className="text-[13px] font-medium text-slate-900">No incidents found</p>
        <p className="mt-1 text-[12px] text-slate-500">Try changing your search or filters.</p>
      </div>
    );
  }

  const menuIncident = menu?.incident;
  const canDecide = menuIncident?.status === 'SUBMITTED' && busyId !== menuIncident.id;
  const canAssign = menuIncident?.status === 'VERIFIED' && busyId !== menuIncident.id;

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] text-slate-500">
              <th className={`${headClass} pl-4`}>Incident ID</th>
              <th className={headClass}>Incident Title</th>
              <th className={headClass}>Type</th>
              <th className={headClass}>Location</th>
              <th className={headClass}>Reported By</th>
              <th className={headClass}>Priority</th>
              <th className={headClass}>Status</th>
              <th className={headClass}>Reported Date</th>
              <th className={headClass}>Assigned Team</th>
              <th className={`${headClass} pr-4 text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12px]">
            {incidents.map((incident) => (
              <tr key={incident.id} className="transition-colors hover:bg-slate-100">
                <td className="whitespace-nowrap py-3.5 pl-4 pr-3 font-mono text-[12px] text-blue-600">
                  <Link
                    href={`/admin/incidents/${incident.id}`}
                    className="no-underline hover:underline"
                  >
                    {incident.id}
                  </Link>
                </td>
                <td className="max-w-56 px-3 py-3.5 font-medium leading-snug text-slate-900">
                  {incident.title}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-slate-500">{incident.type}</td>
                <td className="px-3 py-3.5">
                  <div className="whitespace-nowrap text-slate-800">
                    {incident.province || incident.location}
                  </div>
                  {incident.province && incident.location && (
                    <div className="text-[10.5px] text-slate-500">{incident.location}</div>
                  )}
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 font-mono text-[11px] text-slate-500">
                  {incident.reporterName}
                </td>
                <td className="px-3 py-3.5">
                  <PriorityBadge priority={incident.priority} />
                </td>
                <td className="px-3 py-3.5">
                  <StatusBadge status={incident.status} />
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 font-mono text-[11px] text-slate-500">
                  {formatTableDate(incident.reportedAt)}
                </td>
                <td
                  className={`whitespace-nowrap px-3 py-3.5 ${
                    incident.assignedTeam ? 'text-slate-800' : 'text-slate-500'
                  }`}
                >
                  {incident.assignedTeam ?? 'Unassigned'}
                </td>
                <td className="py-3.5 pl-3 pr-4 text-right">
                  <button
                    type="button"
                    onClick={(event) =>
                      menu?.incident.id === incident.id
                        ? setMenu(null)
                        : openMenu(incident, event.currentTarget)
                    }
                    aria-label={`Actions for ${incident.id}`}
                    aria-haspopup="menu"
                    aria-expanded={menu?.incident.id === incident.id}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:text-slate-900"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {menu && menuIncident && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close actions menu"
            onClick={() => setMenu(null)}
            className="fixed inset-0 z-40 cursor-default"
          />
          <div
            role="menu"
            style={{ top: menu.top, right: menu.right }}
            className="fixed z-50 w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10"
          >
            <Link
              href={`/admin/incidents/${menuIncident.id}`}
              role="menuitem"
              className={`${menuItemClass} text-slate-800 hover:bg-slate-100 hover:text-slate-900`}
            >
              <Eye className="h-3.5 w-3.5" />
              View details
            </Link>
            {onVerify && (
              <button
                type="button"
                role="menuitem"
                disabled={!canDecide}
                onClick={() => {
                  onVerify(menuIncident.id);
                  setMenu(null);
                }}
                className={`${menuItemClass} text-emerald-700 enabled:hover:bg-slate-100`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Verify
              </button>
            )}
            {onReject && (
              <button
                type="button"
                role="menuitem"
                disabled={!canDecide}
                onClick={() => {
                  setRejecting(menuIncident);
                  setMenu(null);
                }}
                className={`${menuItemClass} text-red-700 enabled:hover:bg-slate-100`}
              >
                <X className="h-3.5 w-3.5" />
                Reject
              </button>
            )}
            {onAssign && (
              <button
                type="button"
                role="menuitem"
                disabled={!canAssign}
                onClick={() => {
                  setAssigning(menuIncident);
                  setMenu(null);
                }}
                className={`${menuItemClass} text-blue-600 enabled:hover:bg-slate-100`}
              >
                <UserCheck className="h-3.5 w-3.5" />
                Assign team
              </button>
            )}
            {menuIncident.status !== 'SUBMITTED' && menuIncident.status !== 'VERIFIED' && (
              <p className="px-2.5 pb-1 pt-0.5 text-[10px] text-slate-500">
                No decision or assignment is pending for this report.
              </p>
            )}
            {menuIncident.status === 'SUBMITTED' && onAssign && (
              <p className="px-2.5 pb-1 pt-0.5 text-[10px] text-slate-500">
                Verify the report before assigning a team.
              </p>
            )}
            {menuIncident.status === 'VERIFIED' && (onVerify || onReject) && (
              <p className="px-2.5 pb-1 pt-0.5 text-[10px] text-slate-500">
                Only pending reports can be verified or rejected.
              </p>
            )}
          </div>
        </>
      )}

      {rejecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-title"
            className="w-full max-w-md space-y-3 rounded-xl border border-slate-200 bg-white p-5"
          >
            <div>
              <h3 id="reject-title" className="text-[14px] font-bold text-slate-900">
                Reject {rejecting.id}
              </h3>
              <p className="mt-0.5 text-[12px] text-slate-500">{rejecting.title}</p>
            </div>
            <div className="space-y-1">
              <label htmlFor="table-rejection-reason" className="text-[11px] text-slate-500">
                Reason for Rejection
              </label>
              <textarea
                id="table-rejection-reason"
                rows={4}
                autoFocus
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain why this incident is rejected..."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12px] text-slate-900 placeholder:text-slate-400 focus:border-[#2589F5] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setRejecting(null);
                  setReason('');
                }}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] text-slate-700 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmReject}
                disabled={!reason.trim()}
                className="cursor-pointer rounded-lg bg-red-600 px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {assigning && onAssign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-title"
            className="w-full max-w-md space-y-3 rounded-xl border border-slate-200 bg-white p-5"
          >
            <div>
              <h3 id="assign-title" className="text-[14px] font-bold text-slate-900">
                Assign {assigning.id}
              </h3>
              <p className="mt-0.5 text-[12px] text-slate-500">{assigning.title}</p>
            </div>
            <AssignResponderPanel
              bare
              onCancel={() => setAssigning(null)}
              onAssign={(responder) => {
                onAssign(assigning.id, responder);
                setAssigning(null);
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
