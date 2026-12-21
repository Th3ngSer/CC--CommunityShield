'use client';

import { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';

interface VerifyRejectPanelProps {
  onVerify: () => void;
  onReject: (reason: string) => void;
  disabled?: boolean;
}

export function VerifyRejectPanel({
  onVerify,
  onReject,
  disabled = false,
}: VerifyRejectPanelProps) {
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [reason, setReason] = useState('');

  function handleReject() {
    const trimmedReason = reason.trim();

    if (!trimmedReason) return;

    onReject(trimmedReason);
    setReason('');
    setShowRejectForm(false);
  }

  return (
    <div className="space-y-3 rounded-xl border border-[#24324A] bg-[#18243A] p-5">
      <div>
        <h3 className="text-[14px] font-bold text-white">Verification</h3>
        <p className="mt-0.5 text-[12px] text-slate-400">
          Check the report details and location, then decide.
        </p>
      </div>

      {!showRejectForm ? (
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={onVerify}
            disabled={disabled}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1D7DFA] px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-[#166FE0] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Verify Incident
          </button>

          <button
            type="button"
            onClick={() => setShowRejectForm(true)}
            disabled={disabled}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-red-700/70 bg-red-950/60 px-3.5 py-2 text-[12px] font-semibold text-red-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-3.5 w-3.5" />
            Reject Incident
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="rejection-reason" className="text-[11px] text-slate-400">
              Reason for Rejection
            </label>
            <textarea
              id="rejection-reason"
              rows={4}
              placeholder="Explain why this incident is rejected..."
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
              className="w-full rounded-lg border border-[#24324A] bg-[#111C2E] px-3 py-2 text-[12px] text-white placeholder:text-slate-500 focus:border-[#2589F5] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowRejectForm(false);
                setReason('');
              }}
              disabled={disabled}
              className="cursor-pointer rounded-lg border border-[#24324A] bg-[#111C2E] px-3 py-1.5 text-[12px] text-slate-300 hover:text-white"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleReject}
              disabled={disabled || !reason.trim()}
              className="cursor-pointer rounded-lg bg-red-600 px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Confirm Rejection
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
