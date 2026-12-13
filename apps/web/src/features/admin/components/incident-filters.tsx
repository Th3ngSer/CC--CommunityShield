'use client';

import { useState, type ReactNode } from 'react';
import { CalendarDays, ChevronDown, RotateCcw, Search, X } from 'lucide-react';

import { emptyFilters } from '../hooks/use-incident-filters';
import type { IncidentFilters } from '../types/types';

interface IncidentFiltersProps {
  filters: IncidentFilters;
  onChange: (filters: IncidentFilters) => void;
  types: string[];
  provinces: string[];
  /** First and last report dates of the loaded incidents, as YYYY-MM-DD. */
  dataRange?: { min: string; max: string };
  /** Short description of the dataset, e.g. "Demonstration dataset • 128 total records". */
  recordsLabel?: string;
}

function FilterSelect({
  value,
  onChange,
  label,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className="w-full cursor-pointer appearance-none rounded-lg border border-[#24324A] bg-[#111C2E] py-2 pl-3 pr-8 text-[12px] text-slate-200 focus:border-[#2589F5] focus:outline-none"
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
    </div>
  );
}

// "2026-12-09" -> "Dec 09, 2026"
function formatDateKey(key: string) {
  return new Date(`${key}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

const dateInputClass =
  'w-full rounded-lg border border-[#24324A] bg-[#18243A] px-2.5 py-1.5 font-mono text-[12px] text-slate-200 [color-scheme:dark] focus:border-[#2589F5] focus:outline-none';

export function IncidentFiltersBar({
  filters,
  onChange,
  types,
  provinces,
  dataRange,
  recordsLabel,
}: IncidentFiltersProps) {
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  function updateFilter(field: keyof IncidentFilters, value: string) {
    onChange({ ...filters, [field]: value });
  }

  const dateFiltered = Boolean(filters.dateFrom || filters.dateTo);
  const dateLabel =
    filters.dateFrom && filters.dateTo
      ? `${formatDateKey(filters.dateFrom)} – ${formatDateKey(filters.dateTo)}`
      : filters.dateFrom
        ? `From ${formatDateKey(filters.dateFrom)}`
        : filters.dateTo
          ? `Until ${formatDateKey(filters.dateTo)}`
          : 'All dates';

  return (
    <div className="space-y-3 rounded-xl border border-[#24324A] bg-[#18243A] p-4">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(event) => updateFilter('search', event.target.value)}
            placeholder="Search by incident ID, title, or location..."
            aria-label="Search incidents"
            className="w-full rounded-lg border border-[#24324A] bg-[#111C2E] py-2 pl-8 pr-3 text-[12px] text-white placeholder:text-slate-500 focus:border-[#2589F5] focus:outline-none"
          />
        </div>

        <FilterSelect
          value={filters.priority}
          onChange={(value) => updateFilter('priority', value)}
          label="Filter by priority"
        >
          <option value="">Priority: All</option>
          <option value="CRITICAL">Critical</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </FilterSelect>

        <FilterSelect
          value={filters.status}
          onChange={(value) => updateFilter('status', value)}
          label="Filter by status"
        >
          <option value="">Status: All</option>
          <option value="SUBMITTED">Pending Verification</option>
          <option value="VERIFIED">Verified</option>
          <option value="ASSIGNED">Dispatched</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REJECTED">Rejected</option>
        </FilterSelect>

        <FilterSelect
          value={filters.type}
          onChange={(value) => updateFilter('type', value)}
          label="Filter by type"
        >
          <option value="">Type: All</option>
          {types.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </FilterSelect>

        <FilterSelect
          value={filters.province}
          onChange={(value) => updateFilter('province', value)}
          label="Filter by province"
        >
          <option value="">All Provinces</option>
          {provinces.map((province) => (
            <option key={province} value={province}>
              {province}
            </option>
          ))}
        </FilterSelect>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-400">
          <div className="relative flex items-center gap-1">
            <button
              type="button"
              onClick={() => setDatePickerOpen((open) => !open)}
              aria-haspopup="dialog"
              aria-expanded={datePickerOpen}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-[#111C2E] px-2.5 py-1 text-[11px] text-slate-200 hover:border-[#2589F5] ${
                dateFiltered ? 'border-[#2589F5] font-mono' : 'border-[#24324A]'
              }`}
            >
              <CalendarDays
                className={`h-3.5 w-3.5 ${dateFiltered ? 'text-[#60A5FA]' : 'text-slate-400'}`}
              />
              {dateLabel}
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>
            {dateFiltered && (
              <button
                type="button"
                onClick={() => onChange({ ...filters, dateFrom: '', dateTo: '' })}
                aria-label="Clear date filter"
                title="Clear dates"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-[#111C2E] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}

            {datePickerOpen && (
              <>
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label="Close date picker"
                  onClick={() => setDatePickerOpen(false)}
                  className="fixed inset-0 z-40 cursor-default"
                />
                <div
                  role="dialog"
                  aria-label="Filter by reported date"
                  className="absolute left-0 top-full z-50 mt-1.5 w-64 space-y-3 rounded-lg border border-[#24324A] bg-[#111C2E] p-3 shadow-xl shadow-black/40"
                >
                  <label className="block space-y-1">
                    <span className="text-[11px] text-slate-400">From</span>
                    <input
                      type="date"
                      value={filters.dateFrom}
                      min={dataRange?.min}
                      max={filters.dateTo || dataRange?.max}
                      onChange={(event) => updateFilter('dateFrom', event.target.value)}
                      className={dateInputClass}
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-slate-400">To</span>
                    <input
                      type="date"
                      value={filters.dateTo}
                      min={filters.dateFrom || dataRange?.min}
                      max={dataRange?.max}
                      onChange={(event) => updateFilter('dateTo', event.target.value)}
                      className={dateInputClass}
                    />
                  </label>
                  <div className="flex justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onChange({ ...filters, dateFrom: '', dateTo: '' })}
                      disabled={!dateFiltered}
                      className="cursor-pointer text-[11px] font-medium text-slate-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Clear dates
                    </button>
                    <button
                      type="button"
                      onClick={() => setDatePickerOpen(false)}
                      className="cursor-pointer rounded-md bg-[#1D7DFA] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#166FE0]"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
          {recordsLabel && <span>{recordsLabel}</span>}
        </div>

        <button
          type="button"
          onClick={() => onChange(emptyFilters)}
          className="flex cursor-pointer items-center gap-1 text-[11px] font-medium text-[#60A5FA] hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Filters
        </button>
      </div>
    </div>
  );
}
