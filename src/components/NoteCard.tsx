import { formatNoteTimestamp, type Note } from '../utils/notes';

interface NoteCardProps {
  note: Note;
}

export function NoteCard({ note }: NoteCardProps) {
  const formattedTime = formatNoteTimestamp(note.created_at);

  return (
    <article
      data-testid="note-card"
      className="bg-white border border-slate-200 rounded-xl p-5 transition-colors duration-150 hover:border-slate-300"
    >
      <p className="text-[15px] leading-relaxed text-slate-900 whitespace-pre-wrap break-words">
        {note.text}
      </p>
      <footer className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 text-xs text-slate-500">
        <time
          dateTime={note.created_at}
          className="font-mono tabular-nums"
          title={note.created_at}
        >
          {formattedTime}
        </time>
        <span className="font-mono tabular-nums text-slate-400">
          #{note.id}
        </span>
      </footer>
    </article>
  );
}
