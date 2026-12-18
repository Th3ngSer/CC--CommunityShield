'use client';

import { Camera, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';

import { useTranslation } from '../hooks/use-translation';
import { validatePhoto } from '../lib/validation';
import { ERROR_CLASS } from './form-styles';

interface PhotoPickerProps {
  onChange: (photo: File | null) => void;
  disabled?: boolean;
}

export function PhotoPicker({ onChange, disabled = false }: PhotoPickerProps) {
  const translator = useTranslation();
  const { t } = translator;
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{ name: string; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clear = () => {
    if (input.current) input.current.value = '';
    setPreview(null);
    onChange(null);
  };

  const previewUrl = preview?.url;
  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const problem = await validatePhoto(file);
    setError(problem);
    if (problem) {
      clear();
      return;
    }
    setPreview({ name: file.name, url: URL.createObjectURL(file) });
    onChange(file);
  };

  return (
    <div>
      <label
        className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm text-slate-600 focus-within:ring-2 focus-within:ring-blue-500 hover:bg-slate-100 ${
          disabled ? 'pointer-events-none opacity-50' : ''
        }`}
      >
        <Camera className="h-5 w-5 text-slate-600" aria-hidden="true" />
        {t(preview ? 'Choose a different photo' : 'Add a photo (JPEG or PNG, up to 5 MB)')}
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png"
          disabled={disabled}
          onChange={(event) => void handleSelect(event)}
          className="sr-only"
        />
      </label>

      {error && (
        <p role="alert" className={ERROR_CLASS}>
          {translator.error(error)}
        </p>
      )}

      {preview && (
        <div className="mt-3 flex items-center gap-3">
          <Image
            src={preview.url}
            alt={t('Selected photo')}
            width={80}
            height={80}
            unoptimized
            className="h-20 w-20 rounded-lg object-cover"
          />
          <span className="min-w-0 flex-1 truncate text-sm text-slate-600">{preview.name}</span>
          <button
            type="button"
            onClick={clear}
            disabled={disabled}
            aria-label={t('Remove photo')}
            className="cursor-pointer rounded-lg p-2 text-slate-600 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
