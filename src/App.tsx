import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, StickyNote } from 'lucide-react';
import { NoteCard } from './components/NoteCard';
import { NoteComposer, type FeedbackState } from './components/NoteComposer';
import { sortNotesNewestFirst, type Note } from './utils/notes';

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [draftText, setDraftText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>({ type: 'idle' });

  const fetchNotes = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const response = await fetch('/notes', {
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new Error(errorBody?.error || 'Unable to load saved notes');
      }

      const data = (await response.json()) as Note[];
      setNotes(sortNotesNewestFirst(Array.isArray(data) ? data : []));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Network error while loading notes';
      setLoadError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchNotes();
  }, [fetchNotes]);

  const handleDraftChange = (nextValue: string) => {
    setDraftText(nextValue);
    if (feedback.type !== 'idle') {
      setFeedback({ type: 'idle' });
    }
  };

  const handleSaveNote = async () => {
    setIsSaving(true);
    setFeedback({ type: 'idle' });

    try {
      const response = await fetch('/notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ text: draftText }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        setFeedback({
          type: 'error',
          message: payload?.error || 'Unable to save note. Please try again.',
        });
        return;
      }

      const savedNote = payload?.note as Note | undefined;
      if (savedNote) {
        setNotes((prev) => sortNotesNewestFirst([savedNote, ...prev]));
      } else {
        await fetchNotes();
      }

      setDraftText('');
      setFeedback({
        type: 'success',
        message: payload?.message || 'Note saved successfully',
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Network error: unable to reach the server.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <header className="mb-8 pb-6 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <StickyNote className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Quick Notes
            </h1>
          </div>
          <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600 max-w-2xl">
            Write a quick note, save it permanently to SQLite, and view all saved
            notes immediately without refreshing the page.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-8">
            <NoteComposer
              value={draftText}
              onChange={handleDraftChange}
              onSubmit={handleSaveNote}
              isSaving={isSaving}
              feedback={feedback}
            />
          </div>

          <section
            aria-labelledby="saved-notes-heading"
            className="lg:col-span-7"
          >
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <h2
                id="saved-notes-heading"
                className="text-lg font-semibold tracking-tight text-slate-900"
              >
                Saved Notes
              </h2>
              <span
                data-testid="notes-count"
                className="text-xs font-mono tabular-nums text-slate-500"
              >
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </span>
            </div>

            {isLoading ? (
              <div
                aria-busy="true"
                aria-label="Loading saved notes"
                className="space-y-3"
              >
                {[1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className="bg-white border border-slate-200 rounded-xl p-5 animate-pulse"
                  >
                    <div className="h-4 bg-slate-200 rounded w-3/4 mb-2.5" />
                    <div className="h-4 bg-slate-100 rounded w-1/2 mb-4" />
                    <div className="h-3 bg-slate-100 rounded w-28" />
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div
                role="alert"
                className="bg-white border border-red-200 rounded-xl p-6 text-sm text-red-800"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle
                    className="w-4 h-4 mt-0.5 shrink-0 text-red-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Could not load notes</p>
                    <p className="mt-1 text-red-700">{loadError}</p>
                    <button
                      type="button"
                      onClick={() => void fetchNotes()}
                      className="mt-3 inline-flex items-center min-h-[40px] px-4 py-2 rounded-lg border border-red-300 bg-red-50 text-xs font-semibold text-red-800 hover:bg-red-100 transition-colors cursor-pointer"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              </div>
            ) : notes.length === 0 ? (
              <div
                data-testid="empty-notes-state"
                className="bg-white border border-slate-200 rounded-xl px-6 py-12 text-center"
              >
                <p className="text-base font-semibold text-slate-900">
                  No notes yet
                </p>
                <p className="mt-1.5 text-sm text-slate-500">
                  Your saved notes will appear here, newest first.
                </p>
              </div>
            ) : (
              <div data-testid="notes-list" className="space-y-3">
                {notes.map((note) => (
                  <NoteCard key={note.id} note={note} />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
