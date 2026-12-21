'use client';

import { useMemo, useState } from 'react';

import type { AdminIncident, IncidentFilters } from '../types/types';

export const emptyFilters: IncidentFilters = {
  search: '',
  status: '',
  priority: '',
  type: '',
  province: '',
  dateFrom: '',
  dateTo: '',
};

/** Local calendar date of an ISO timestamp as YYYY-MM-DD, matching <input type="date">. */
export function toDateKey(value: string | number) {
  return new Date(value).toLocaleDateString('en-CA');
}

export function useIncidentFilters(incidents: AdminIncident[], initialSearch = '') {
  const [filters, setFilters] = useState<IncidentFilters>({
    ...emptyFilters,
    search: initialSearch,
  });

  const filteredIncidents = useMemo(() => {
    const search = filters.search.trim().toLowerCase();

    return incidents.filter((incident) => {
      const matchesSearch =
        !search ||
        incident.id.toLowerCase().includes(search) ||
        incident.title.toLowerCase().includes(search) ||
        incident.location.toLowerCase().includes(search) ||
        incident.province.toLowerCase().includes(search);

      const matchesStatus = !filters.status || incident.status === filters.status;
      const matchesPriority = !filters.priority || incident.priority === filters.priority;
      const matchesType = !filters.type || incident.type === filters.type;
      const matchesProvince = !filters.province || incident.province === filters.province;

      const day = toDateKey(incident.reportedAt);
      const matchesDate =
        (!filters.dateFrom || day >= filters.dateFrom) &&
        (!filters.dateTo || day <= filters.dateTo);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesType &&
        matchesProvince &&
        matchesDate
      );
    });
  }, [incidents, filters]);

  return { filters, setFilters, filteredIncidents };
}
