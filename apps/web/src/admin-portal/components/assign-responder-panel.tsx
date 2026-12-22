'use client';

import { useState } from 'react';
import { ChevronDown, UserCheck } from 'lucide-react';

import { useResponders } from '../hooks/use-incidents';
import type { Responder } from '../types/types';

interface AssignResponderPanelProps {
  onAssign: (responder: Responder) => void;
  onCancel?: () => void;
  disabled?: boolean;
  /** Drop the card frame and heading when rendered inside a dialog. */
  bare?: boolean;
}

export function AssignResponderPanel({
  onAssign,
  onCancel,
  disabled = false,
  bare = false,
}: AssignResponderPanelProps) {
  const { responders, loading, error } = useResponders();
  const [responderId, setResponderId] = useState('');

  const selected = responders.find((responder) => responder.id === responderId);

  function handleAssign() {
    if (selected) onAssign(selected);
  }

  return (
    <div
      className={
        bare ? 'space-y-3' : 'space-y-3 rounded-xl border border-[#24324A] bg-[#18243A] p-5'
      }
    >
      {!bare && (
        <div>
          <h3 className="text-[14px] font-bold text-white">Assign Responder</h3>
          <p className="mt-0.5 text-[12px] text-slate-400">
            This report is verified. Choose a responder team to handle it.
          </p>
        </div>
      )}

      {error ? (
        <p className="rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-[12px] text-red-400">
          {error}
        </p>
      ) : (
        <div className="space-y-1">
          <label htmlFor="assign-responder" className="text-[11px] text-slate-400">
            Responder team
          </label>
          <div className="relative">
            <select
              id="assign-responder"
              value={responderId}
              onChange={(event) => setResponderId(event.target.value)}
              disabled={disabled || loading}
              className="w-full cursor-pointer appearance-none rounded-lg border border-[#24324A] bg-[#111C2E] py-2 pl-3 pr-8 text-[12px] text-slate-200 focus:border-[#2589F5] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">{loading ? 'Loading responders...' : 'Select a team'}</option>
              {responders.map((responder) => (
                <option key={responder.id} value={responder.id}>
                  {responder.displayName}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>
          {!loading && responders.length === 0 && (
            <p className="text-[11px] text-slate-500">No responders are available.</p>
          )}
        </div>
      )}

      <div className={onCancel ? 'flex justify-end gap-2' : 'grid grid-cols-1'}>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={disabled}
            className="cursor-pointer rounded-lg border border-[#24324A] bg-[#111C2E] px-3 py-1.5 text-[12px] text-slate-300 hover:text-white"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={handleAssign}
          disabled={disabled || !selected}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1D7DFA] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#166FE0] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <UserCheck className="h-3.5 w-3.5" />
          Assign Incident
        </button>
      </div>
    </div>
  );
}
