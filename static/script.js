const form = document.getElementById('note-form');
const noteInput = document.getElementById('note-input');
const saveBtn = document.getElementById('save-btn');
const charCount = document.getElementById('char-count');
const notesCount = document.getElementById('notes-count');
const notesContainer = document.getElementById('notes-container');
const feedbackBanner = document.getElementById('feedback-banner');

function showFeedback(type, message) {
  feedbackBanner.textContent = message;
  feedbackBanner.className = `feedback-banner ${type}`;
  feedbackBanner.setAttribute('role', type === 'error' ? 'alert' : 'status');
}

function clearFeedback() {
  feedbackBanner.textContent = '';
  feedbackBanner.className = 'feedback-banner hidden';
  feedbackBanner.removeAttribute('role');
}

function formatTimestamp(rawTimestamp) {
  if (!rawTimestamp) return '';
  const iso = rawTimestamp.includes('T')
    ? rawTimestamp
    : `${rawTimestamp.replace(' ', 'T')}Z`;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return rawTimestamp;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsed);
}

function renderLoadingState() {
  notesContainer.innerHTML = '';
  const loading = document.createElement('div');
  loading.className = 'loading-state';
  loading.textContent = 'Loading saved notes...';
  notesContainer.appendChild(loading);
}

function renderLoadError(message) {
  notesContainer.innerHTML = '';
  const box = document.createElement('div');
  box.className = 'error-state';
  box.setAttribute('role', 'alert');

  const title = document.createElement('strong');
  title.textContent = 'Could not load notes';

  const details = document.createElement('p');
  details.textContent = message;

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.className = 'retry-btn';
  retryBtn.textContent = 'Try Again';
  retryBtn.addEventListener('click', () => {
    void loadNotes();
  });

  box.appendChild(title);
  box.appendChild(details);
  box.appendChild(retryBtn);
  notesContainer.appendChild(box);
}

function renderNotes(notes) {
  notesContainer.innerHTML = '';
  notesCount.textContent = `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`;

  if (!notes.length) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';

    const title = document.createElement('strong');
    title.textContent = 'No notes yet';

    const subtitle = document.createElement('p');
    subtitle.textContent = 'Your saved notes will appear here, newest first.';

    empty.appendChild(title);
    empty.appendChild(subtitle);
    notesContainer.appendChild(empty);
    return;
  }

  notes.forEach((note) => {
    const card = document.createElement('article');
    card.className = 'note-card';

    const content = document.createElement('p');
    content.className = 'note-content';
    content.textContent = note.text;

    const footer = document.createElement('footer');
    footer.className = 'note-footer';

    const timeEl = document.createElement('time');
    timeEl.className = 'note-time';
    timeEl.dateTime = note.created_at;
    timeEl.textContent = formatTimestamp(note.created_at);

    const idEl = document.createElement('span');
    idEl.className = 'note-id';
    idEl.textContent = `#${note.id}`;

    footer.appendChild(timeEl);
    footer.appendChild(idEl);
    card.appendChild(content);
    card.appendChild(footer);
    notesContainer.appendChild(card);
  });
}

async function loadNotes() {
  renderLoadingState();

  try {
    const response = await fetch('/notes', {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to load saved notes');
    }
    const notes = await response.json();
    renderNotes(Array.isArray(notes) ? notes : []);
  } catch (error) {
    renderLoadError(error.message || 'Network error while loading notes.');
  }
}

async function submitNote() {
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';
  clearFeedback();

  try {
    const response = await fetch('/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ text: noteInput.value }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      showFeedback('error', data.error || 'Unable to save note.');
      return;
    }

    noteInput.value = '';
    charCount.textContent = '0 / 5,000';
    showFeedback('success', data.message || 'Note saved successfully');
    await loadNotes();
  } catch {
    showFeedback('error', 'Network error: unable to reach the server.');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Note';
    noteInput.focus();
  }
}

noteInput.addEventListener('input', () => {
  charCount.textContent = `${noteInput.value.length} / 5,000`;
  clearFeedback();
});

noteInput.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !saveBtn.disabled) {
    event.preventDefault();
    void submitNote();
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  void submitNote();
});

void loadNotes();
