import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatNoteTimestamp,
  MAX_NOTE_LENGTH,
  sortNotesNewestFirst,
  validateNoteInput,
  type Note,
} from './notes';

test('validateNoteInput rejects empty and non-string inputs', () => {
  assert.deepEqual(validateNoteInput(''), {
    valid: false,
    error: 'Note cannot be empty',
  });
  assert.deepEqual(validateNoteInput('   \n\t  '), {
    valid: false,
    error: 'Note cannot be empty',
  });
  assert.deepEqual(validateNoteInput(null), {
    valid: false,
    error: 'Note cannot be empty',
  });
  assert.deepEqual(validateNoteInput(undefined), {
    valid: false,
    error: 'Note cannot be empty',
  });
});

test('validateNoteInput trims outer whitespace and accepts valid text', () => {
  assert.deepEqual(validateNoteInput('  Complete Python assignment  '), {
    valid: true,
    text: 'Complete Python assignment',
  });
  assert.deepEqual(validateNoteInput('Line 1\nLine 2'), {
    valid: true,
    text: 'Line 1\nLine 2',
  });
});

test('validateNoteInput rejects excessively long notes', () => {
  const overLimit = 'a'.repeat(MAX_NOTE_LENGTH + 1);
  const result = validateNoteInput(overLimit);
  assert.equal(result.valid, false);
});

test('sortNotesNewestFirst orders notes by created_at descending then id descending', () => {
  const notes: Note[] = [
    { id: 1, text: 'First note', created_at: '2026-12-14 14:30:00' },
    { id: 2, text: 'Same second older id', created_at: '2026-12-14 15:00:00' },
    { id: 3, text: 'Same second newer id', created_at: '2026-12-14 15:00:00' },
  ];

  const sorted = sortNotesNewestFirst(notes);
  assert.deepEqual(
    sorted.map((note) => note.id),
    [3, 2, 1],
  );
});

test('formatNoteTimestamp formats SQLite UTC timestamps cleanly', () => {
  const formatted = formatNoteTimestamp('2026-12-14 14:30:00');
  assert.match(formatted, /2026/);
  assert.notEqual(formatted, '');
});
