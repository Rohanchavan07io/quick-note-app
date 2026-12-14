import { type FormEvent, type KeyboardEvent, useRef } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { MAX_NOTE_LENGTH } from '../utils/notes';

export type FeedbackState =
  | { type: 'idle' }
  | { type: 'success'; message: string }
  | { type: 'error'; message: string };

interface NoteComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => Promise<void>;
  isSaving: boolean;
  feedback: FeedbackState;
}

export function NoteComposer({
  value,
  onChange,
  onSubmit,
  isSaving,
  feedback,
}: NoteComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit();
    textareaRef.current?.focus();
  };

  const handleKeyDown = async (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && !isSaving) {
      event.preventDefault();
      await onSubmit();
    }
  };

  const characterCount = value.length;

  return (
    <section
      aria-labelledby="composer-heading"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
        <div className="flex items-baseline justify-between gap-4">
          <label
            id="composer-heading"
            htmlFor="note-input"
            className="text-sm font-semibold text-slate-900"
          >
            New Note
          </label>
          <span
            className="text-xs font-mono tabular-nums text-slate-500"
            aria-live="polite"
          >
            {characterCount} / {MAX_NOTE_LENGTH.toLocaleString()}
          </span>
        </div>

        <textarea
          ref={textareaRef}
          id="note-input"
          name="text"
          rows={5}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a study note, reminder, or quick thought..."
          disabled={isSaving}
          maxLength={MAX_NOTE_LENGTH}
          aria-describedby={
            feedback.type !== 'idle' ? 'composer-feedback' : 'composer-hint'
          }
          className="w-full resize-y min-h-[136px] rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-3 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15 disabled:opacity-60"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p id="composer-hint" className="text-xs text-slate-500">
            Press Ctrl+Enter to save quickly
          </p>

          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-blue-600 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-700 active:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSaving ? 'Saving...' : 'Save Note'}
          </button>
        </div>

        {feedback.type !== 'idle' && (
          <div
            id="composer-feedback"
            role={feedback.type === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm font-medium ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2
                className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="w-4 h-4 mt-0.5 shrink-0 text-red-600"
                aria-hidden="true"
              />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </form>
    </section>
  );
}
