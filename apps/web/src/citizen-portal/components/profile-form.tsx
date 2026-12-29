'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';

import { Input } from '@/shared/components/ui/input';
import { useTranslation } from '../hooks/use-translation';
import type { Message } from '../lib/translate';
import { validateProfile } from '../lib/validation';
import type { CitizenProfile, ProfileErrors, ProfileValues } from '../types/profile.types';
import { FIELD_CLASS, LABEL_CLASS } from './form-styles';

const FIELDS: {
  name: keyof ProfileValues;
  label: Message;
  type: 'text' | 'tel';
  autoComplete: string;
}[] = [
  { name: 'displayName', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'phone', label: 'Mobile Phone', type: 'tel', autoComplete: 'tel' },
  { name: 'emergencyContact', label: 'Emergency Contact', type: 'text', autoComplete: 'off' },
];

interface ProfileFormProps {
  profile: CitizenProfile;
  onSave: (values: ProfileValues) => void;
  onCancel: () => void;
}

export function ProfileForm({ profile, onSave, onCancel }: ProfileFormProps) {
  const { t, sample, error } = useTranslation();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<ProfileErrors>({});

  const focus = (name: keyof ProfileValues) =>
    form.current?.querySelector<HTMLInputElement>(`[name="${name}"]`)?.focus();
  useEffect(() => focus('displayName'), []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (name: keyof ProfileValues) => {
      const typed = String(data.get(name) ?? '').trim();
      const saved = profile[name] ?? '';
      // Sample text is shown translated. Unless it was changed, keep the original.
      return typed === sample(saved) ? saved : typed;
    };
    const values: ProfileValues = {
      displayName: read('displayName'),
      phone: read('phone'),
      emergencyContact: read('emergencyContact'),
    };
    const problems = validateProfile(values);
    setErrors(problems);
    const first = FIELDS.find(({ name }) => problems[name]);
    if (first) focus(first.name);
    else onSave(values);
  };

  return (
    <form ref={form} noValidate onSubmit={handleSubmit} className="space-y-4">
      {FIELDS.map(({ name, label, type, autoComplete }) => {
        const problem = errors[name];
        return (
          <div key={name}>
            <label htmlFor={name} className={LABEL_CLASS}>
              {t(label)}
            </label>
            <Input
              id={name}
              name={name}
              type={type}
              autoComplete={autoComplete}
              required={name === 'displayName'}
              defaultValue={sample(profile[name] ?? '')}
              error={problem && error(problem)}
              className={FIELD_CLASS}
            />
          </div>
        );
      })}
      <div>
        <label htmlFor="email" className={LABEL_CLASS}>
          {t('Email')}
        </label>
        <Input
          id="email"
          type="email"
          value={profile.email}
          readOnly
          aria-describedby="email-hint"
          className={`${FIELD_CLASS} bg-slate-100! text-slate-600!`}
        />
        <p id="email-hint" className="mt-1.5 text-sm text-slate-600">
          {t('You sign in with this email, so it cannot be changed here.')}
        </p>
      </div>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row">
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-blue-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-blue-800"
        >
          {t('Save changes')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="cursor-pointer rounded-lg border border-slate-300 px-6 py-3 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-100"
        >
          {t('Cancel')}
        </button>
      </div>
      <p className="text-sm text-slate-600">
        {t('Demo mode: changes are kept only in this browser tab.')}
      </p>
    </form>
  );
}
