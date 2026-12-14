export interface Note {
  id: number;
  text: string;
  created_at: string;
}

export type NoteValidationResult =
  | { valid: true; text: string }
  | { valid: false; error: string };

export const MAX_NOTE_LENGTH = 5000;

export function validateNoteInput(input: unknown): NoteValidationResult {
  if (typeof input !== 'string') {
    return { valid: false, error: 'Note cannot be empty' };
  }

  const trimmed = input.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'Note cannot be empty' };
  }

  if (trimmed.length > MAX_NOTE_LENGTH) {
    return {
      valid: false,
      error: `Note cannot exceed ${MAX_NOTE_LENGTH.toLocaleString()} characters`,
    };
  }

  return { valid: true, text: trimmed };
}

export function sortNotesNewestFirst(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => {
    const timeDiff = b.created_at.localeCompare(a.created_at);
    if (timeDiff !== 0) {
      return timeDiff;
    }
    return b.id - a.id;
  });
}

export function formatNoteTimestamp(rawTimestamp: string): string {
  if (!rawTimestamp) {
    return '';
  }

  // SQLite CURRENT_TIMESTAMP returns UTC in "YYYY-MM-DD HH:MM:SS" format
  const isoCandidate = rawTimestamp.includes('T')
    ? rawTimestamp
    : `${rawTimestamp.replace(' ', 'T')}Z`;

  const parsed = new Date(isoCandidate);
  if (Number.isNaN(parsed.getTime())) {
    return rawTimestamp;
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsed);
}
