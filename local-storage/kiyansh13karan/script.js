const NOTES_STORAGE_KEY = "tt3_quick_notes_kiyansh13karan";
const THEME_STORAGE_KEY = "tt3_theme_kiyansh13karan";
const VALID_COLORS = new Set(["yellow", "mint", "sky", "rose", "lavender"]);

function getStoredTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    return "light";
  }

  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    const isDark = theme === "dark";
    toggleBtn.setAttribute("aria-pressed", String(isDark));
    toggleBtn.textContent = isDark ? "Light Mode" : "Dark Mode";
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota errors in restricted environments.
  }
}

// Apply stored theme immediately when script executes to prevent flash on reload.
let currentTheme = getStoredTheme();
applyTheme(currentTheme);

function loadNotes() {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.text === "string" &&
        item.text.trim().length > 0 &&
        VALID_COLORS.has(item.color)
    );
  } catch {
    return [];
  }
}

function saveNotes(notes) {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage errors if localStorage is unavailable.
  }
}

let notes = loadNotes();

document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("theme-toggle");
  const noteForm = document.getElementById("note-form");
  const noteInput = document.getElementById("note-input");
  const formError = document.getElementById("form-error");
  const notesGrid = document.getElementById("notes-grid");
  const emptyState = document.getElementById("empty-state");
  const notesCount = document.getElementById("notes-count");

  applyTheme(currentTheme);

  function showFormError(message) {
    formError.textContent = message;
    formError.hidden = false;
  }

  function clearFormError() {
    formError.textContent = "";
    formError.hidden = true;
  }

  function renderNotes() {
    notesGrid.replaceChildren();

    notesCount.textContent = `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;
    emptyState.hidden = notes.length > 0;

    notes.forEach((note) => {
      const card = document.createElement("li");
      card.className = "note-card";
      card.dataset.color = note.color;

      const body = document.createElement("p");
      body.className = "note-body";
      body.textContent = note.text;

      const footer = document.createElement("div");
      footer.className = "note-footer";

      const tag = document.createElement("span");
      tag.className = "note-tag";
      tag.textContent = note.color;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "delete-btn";
      deleteBtn.textContent = "Delete";
      deleteBtn.setAttribute("aria-label", `Delete ${note.color} note`);
      deleteBtn.addEventListener("click", () => {
        notes = notes.filter((item) => item.id !== note.id);
        saveNotes(notes);
        renderNotes();
      });

      footer.append(tag, deleteBtn);
      card.append(body, footer);
      notesGrid.appendChild(card);
    });
  }

  function addNote() {
    const text = noteInput.value.trim();
    if (!text) {
      showFormError("Cannot add an empty note. Please write something first.");
      noteInput.focus();
      return;
    }

    const selectedRadio = noteForm.querySelector('input[name="note-color"]:checked');
    const color = selectedRadio && VALID_COLORS.has(selectedRadio.value)
      ? selectedRadio.value
      : "yellow";

    const newNote = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text,
      color,
    };

    notes = [newNote, ...notes];
    saveNotes(notes);
    renderNotes();

    noteInput.value = "";
    clearFormError();
    noteInput.focus();
  }

  themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(currentTheme);
    saveTheme(currentTheme);
  });

  noteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addNote();
  });

  noteInput.addEventListener("input", () => {
    if (noteInput.value.trim()) {
      clearFormError();
    }
  });

  noteInput.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      addNote();
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === NOTES_STORAGE_KEY) {
      notes = loadNotes();
      renderNotes();
    } else if (event.key === THEME_STORAGE_KEY) {
      currentTheme = getStoredTheme();
      applyTheme(currentTheme);
    }
  });

  renderNotes();
});
