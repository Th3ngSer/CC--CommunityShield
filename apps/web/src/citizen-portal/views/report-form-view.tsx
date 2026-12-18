'use client';

import { ArrowLeft, ArrowRight, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Textarea } from '@/shared/components/ui/textarea';
import { USE_MOCK } from '../api/report-api';
import { ERROR_CLASS, FIELD_CLASS, LABEL_CLASS } from '../components/form-styles';
import { IncidentTypeIcon } from '../components/incident-type-icon';
import { LocationPicker } from '../components/location-picker';
import { PhotoPicker } from '../components/photo-picker';
import { useReportForm } from '../hooks/use-report-form';
import { useTranslation } from '../hooks/use-translation';
import { URGENCY_LABEL } from '../lib/report-utils';
import type { Message } from '../lib/translate';
import { DESCRIPTION_MAX } from '../lib/validation';
import { INCIDENT_TYPES, URGENCY_LEVELS, type Urgency } from '../types/report.types';

const URGENCY_STYLE: Record<Urgency, { dot: string; selected: string }> = {
  Critical: { dot: 'bg-red-600', selected: 'border-red-500 bg-red-50 text-red-800' },
  High: { dot: 'bg-amber-500', selected: 'border-amber-500 bg-amber-50 text-amber-900' },
  Moderate: { dot: 'bg-blue-600', selected: 'border-blue-500 bg-blue-50 text-blue-800' },
};

const CHOICE_CLASS = 'cursor-pointer rounded-2xl border-2 p-3 text-base transition';
const UNSELECTED = 'border-slate-200 bg-white text-slate-700 hover:border-blue-300';
const MAIN_BUTTON =
  'ml-auto inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-bold text-white shadow-md transition disabled:opacity-50';

type Step = 'what' | 'where' | 'details';

const TITLES: Record<Step, Message> = {
  what: 'What is happening?',
  where: 'Where is it?',
  details: 'Tell us more',
};

// The API has no type or urgency yet. Hiding that step is safer than letting a
// citizen mark a report as critical and then dropping the choice.
const STEPS: Step[] = USE_MOCK ? ['what', 'where', 'details'] : ['where', 'details'];

export function ReportFormView() {
  const { t, error } = useTranslation();
  const form = useReportForm();
  const { values } = form;
  const [index, setIndex] = useState(0);
  const step = STEPS[index] ?? 'details';
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Start each new step at the top, for screen readers too.
  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo(0, 0);
    heading.current?.focus();
  }, [index]);

  const goTo = (next: number) => {
    moved.current = true;
    setIndex(next);
  };

  const handleNext = () => {
    if (step === 'where' && !form.checkLocation()) return;
    if (step === 'details') {
      if (!form.submitting) void form.submit();
    } else goTo(index + 1);
  };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        handleNext();
      }}
      className="mx-auto max-w-2xl space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <div>
        <p className="text-sm font-semibold text-blue-700">
          {t('Step {step} of {total}', { step: index + 1, total: STEPS.length })}
        </p>
        <div className="mt-2 flex gap-2" aria-hidden="true">
          {STEPS.map((name, position) => (
            <span
              key={name}
              className={`h-2 flex-1 rounded-full ${position <= index ? 'bg-blue-600' : 'bg-slate-200'}`}
            />
          ))}
        </div>
        <h2
          ref={heading}
          tabIndex={-1}
          className="mt-4 text-2xl font-extrabold text-slate-900 outline-none"
        >
          {t(TITLES[step])}
        </h2>
      </div>

      {step === 'what' && (
        <>
          <div role="group" aria-label={t('What is happening?')} className="grid grid-cols-2 gap-3">
            {INCIDENT_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={values.type === type}
                onClick={() => form.update({ type })}
                className={`${CHOICE_CLASS} flex flex-col items-center gap-2 py-4 text-center font-bold ${
                  values.type === type ? 'border-blue-500 bg-blue-50 text-blue-800' : UNSELECTED
                }`}
              >
                <IncidentTypeIcon type={type} />
                {t(type)}
              </button>
            ))}
          </div>

          <h3 className="text-lg font-bold text-slate-900">{t('How serious is it?')}</h3>
          <div role="group" aria-label={t('How serious is it?')} className="grid gap-2.5">
            {URGENCY_LEVELS.map((urgency) => {
              const { dot, selected } = URGENCY_STYLE[urgency];
              return (
                <button
                  key={urgency}
                  type="button"
                  aria-pressed={values.urgency === urgency}
                  onClick={() => form.update({ urgency })}
                  className={`${CHOICE_CLASS} flex items-center gap-3 text-left font-bold ${
                    values.urgency === urgency ? selected : UNSELECTED
                  }`}
                >
                  <span className={`h-4 w-4 shrink-0 rounded-full ${dot}`} />
                  {t(URGENCY_LABEL[urgency])}
                </button>
              );
            })}
          </div>
        </>
      )}

      {step === 'where' && (
        <LocationPicker
          values={values}
          errors={form.errors}
          onChange={form.update}
          onPick={form.setCoordinates}
        />
      )}

      {/* Stays mounted, so going back does not lose the chosen photo. */}
      <div hidden={step !== 'details'}>
        <label htmlFor="description" className={LABEL_CLASS}>
          {t('What do you see?')}
        </label>
        <Textarea
          id="description"
          rows={4}
          maxLength={DESCRIPTION_MAX}
          value={values.description}
          onChange={(event) => form.update({ description: event.target.value })}
          error={form.errors.description && error(form.errors.description)}
          placeholder={t('How deep is the water? Is it rising? Does anyone need help?')}
          className={FIELD_CLASS}
        />
        <p className={`${LABEL_CLASS} mt-4`}>{t('Photo (optional)')}</p>
        <PhotoPicker onChange={form.setPhoto} disabled={form.submitting} />
      </div>

      {form.submitError && (
        <p role="alert" className={ERROR_CLASS}>
          {error(form.submitError)}
        </p>
      )}

      <div className="flex items-center gap-3 pt-1">
        {index > 0 && (
          <button
            type="button"
            disabled={form.submitting}
            onClick={() => goTo(index - 1)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-3.5 text-base font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            {t('Back')}
          </button>
        )}
        {step === 'details' ? (
          <button
            type="submit"
            disabled={form.submitting}
            className={`${MAIN_BUTTON} bg-red-600 hover:bg-red-700`}
          >
            <Send className="h-5 w-5" aria-hidden="true" />
            {t(form.submitting ? 'Sending Report...' : 'Send report')}
          </button>
        ) : (
          <button type="submit" className={`${MAIN_BUTTON} bg-blue-600 hover:bg-blue-700`}>
            {t('Next')}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  );
}
