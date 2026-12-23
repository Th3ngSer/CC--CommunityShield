'use client';

import { useMemo, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';

import { AdminPageActions } from '../components/admin-header';
import { IncidentFiltersBar } from '../components/incident-filters';
import { IncidentTable } from '../components/incident-table';
import { USE_MOCK } from '../api/api';
import { useAdminSettings } from '../hooks/use-admin-settings';
import { toDateKey, useIncidentFilters } from '../hooks/use-incident-filters';
import { useIncidents } from '../hooks/use-incidents';
import { exportIncidentsCsv } from '../lib/export-csv';
import type { IncidentFilters, Responder } from '../types/types';

const actionButtonClass =
  'flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[12px] font-medium text-slate-800 hover:bg-slate-100 hover:text-slate-900';

// Page numbers to show: all when few, otherwise a window around the current page.
function pageWindow(current: number, total: number) {
  const size = Math.min(5, total);
  const start = Math.min(Math.max(1, current - 2), total - size + 1);
  return Array.from({ length: size }, (_, index) => start + index);
}

export function IncidentsView({ initialSearch = '' }: { initialSearch?: string }) {
  const { incidents, loading, error, refresh, verify, reject, assign } = useIncidents();
  const { filters, setFilters, filteredIncidents } = useIncidentFilters(incidents, initialSearch);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const { incidentsPageSize: pageSize } = useAdminSettings();

  const types = useMemo(
    () => [...new Set(incidents.map((i) => i.type))].sort((a, b) => a.localeCompare(b)),
    [incidents],
  );
  const provinces = useMemo(
    () =>
      [...new Set(incidents.map((i) => i.province).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [incidents],
  );

  const total = incidents.length;
  const reportedTimes = incidents.map((incident) => new Date(incident.reportedAt).getTime());
  const dataRange = reportedTimes.length
    ? { min: toDateKey(Math.min(...reportedTimes)), max: toDateKey(Math.max(...reportedTimes)) }
    : undefined;
  const recordsLabel = `${USE_MOCK ? 'Demonstration dataset' : 'Live dataset'} • ${total} total records`;

  const totalPages = Math.max(1, Math.ceil(filteredIncidents.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const firstRow = (currentPage - 1) * pageSize;
  const pageRows = filteredIncidents.slice(firstRow, firstRow + pageSize);

  function handleFiltersChange(next: IncidentFilters) {
    setFilters(next);
    setPage(1);
  }

  async function handleVerify(id: string) {
    setBusyId(id);
    try {
      await verify(id);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to verify incident.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(id: string, reason: string) {
    setBusyId(id);
    try {
      await reject(id, reason);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to reject incident.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleAssign(id: string, responder: Responder) {
    setBusyId(id);
    try {
      await assign(id, responder);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to assign incident.');
    } finally {
      setBusyId(null);
    }
  }

  const pagerButtonClass =
    'flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-md border px-2 text-[11px] font-medium disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div className="space-y-4">
      <AdminPageActions>
        <button type="button" onClick={refresh} className={actionButtonClass}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
        <button
          type="button"
          onClick={() => exportIncidentsCsv(filteredIncidents)}
          disabled={filteredIncidents.length === 0}
          className={`${actionButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
        >
          <Download className="h-3.5 w-3.5" />
          Export Reports
        </button>
      </AdminPageActions>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
          {error}
        </p>
      )}

      <IncidentFiltersBar
        filters={filters}
        onChange={handleFiltersChange}
        types={types}
        provinces={provinces}
        dataRange={dataRange}
        recordsLabel={recordsLabel}
      />

      {/* Incidents table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <p className="p-10 text-center text-[12px] text-slate-500">Loading incidents...</p>
        ) : (
          <IncidentTable
            incidents={pageRows}
            onVerify={(id) => void handleVerify(id)}
            onReject={(id, reason) => void handleReject(id, reason)}
            onAssign={(id, responder) => void handleAssign(id, responder)}
            busyId={busyId}
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>
              Showing{' '}
              <span className="font-semibold text-slate-900">
                {filteredIncidents.length === 0
                  ? 0
                  : `${firstRow + 1}–${firstRow + pageRows.length}`}
              </span>{' '}
              of <span className="font-semibold text-slate-900">{filteredIncidents.length}</span>{' '}
              incidents
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              className={`${pagerButtonClass} border-slate-200 bg-white text-slate-700 hover:text-slate-900`}
            >
              Previous
            </button>
            {pageWindow(currentPage, totalPages).map((number) => (
              <button
                key={number}
                type="button"
                onClick={() => setPage(number)}
                aria-current={number === currentPage ? 'page' : undefined}
                className={`${pagerButtonClass} ${
                  number === currentPage
                    ? 'border-[#2589F5] bg-[#1D7DFA] text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:text-slate-900'
                }`}
              >
                {number}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`${pagerButtonClass} border-slate-200 bg-white text-slate-700 hover:text-slate-900`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
