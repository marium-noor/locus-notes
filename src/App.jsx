import React, { useState, useEffect } from "react";

function App() {
  // State management
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", body: "" });

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Load notes and theme from localStorage on mount
  useEffect(() => {
    const savedNotes = localStorage.getItem("locus-notes");
    const savedTheme = localStorage.getItem("locus-theme");

    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }

    if (savedTheme === "dark") {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  // Save notes to localStorage whenever notes change
  useEffect(() => {
    localStorage.setItem("locus-notes", JSON.stringify(notes));
  }, [notes]);

  // Handle theme toggle
  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem("locus-theme", newTheme ? "dark" : "light");

    if (newTheme) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  // Create new note
  const createNote = () => {
    const newNote = {
      id: Date.now(),
      title: "Untitled Note",
      body: "",
      timestamp: new Date().toISOString(),
    };
    setNotes([newNote, ...notes]);
    setSelectedNoteId(newNote.id);
  };

  // Update note
  const updateNote = (id, field, value) => {
    setNotes(
      notes.map((note) =>
        note.id === id
          ? { ...note, [field]: value, timestamp: new Date().toISOString() }
          : note
      )
    );
  };

  // Delete note
  const deleteNote = (id) => {
    setNotes(notes.filter((note) => note.id !== id));
    if (selectedNoteId === id) {
      setSelectedNoteId(null);
    }
  };

  // Filter notes based on search query
  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.body.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get selected note
  const selectedNote = notes.find((note) => note.id === selectedNoteId);

  // Mobile navigation handlers
  const handleNoteSelect = (noteId) => {
    setSelectedNoteId(noteId);
  };

  const handleBackToList = () => {
    setSelectedNoteId(null);
  };

  // Edit modal handlers
  const openEditModal = (note, e) => {
    e.stopPropagation(); // Prevent note selection when clicking edit
    setEditingNote(note);
    setEditForm({ title: note.title, body: note.body });
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setEditingNote(null);
    setEditForm({ title: "", body: "" });
  };

  const handleEditFormChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const saveEditedNote = () => {
    if (editingNote) {
      updateNote(editingNote.id, "title", editForm.title);
      updateNote(editingNote.id, "body", editForm.body);
      closeEditModal();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      closeEditModal();
    }
  };

  return (
    <div
      className={`app ${isDarkMode ? "dark" : "light"}`}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      {/* Header */}
      <header className={`header ${isDarkMode ? "dark" : "light"}`}>
        <div className="header-content">
          <h1 className="app-title">Locus Notes</h1>
          <button
            onClick={toggleTheme}
            className={`theme-toggle ${isDarkMode ? "dark" : "light"}`}
            aria-label="Toggle theme"
          >
            {isDarkMode ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      <div className="main-container">
        {/* Notes List Sidebar */}
        <div
          className={`sidebar ${
            isMobile && selectedNoteId ? "mobile-hidden" : "desktop"
          } ${isDarkMode ? "dark" : "light"}`}
        >
          {/* Search and New Note */}
          <div className="controls">
            <div className="search-container">
              <input
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`search-input ${isDarkMode ? "dark" : "light"}`}
              />
              <span className="search-icon">🔍</span>
            </div>

            <button onClick={createNote} className="new-note-btn">
              + New Note
            </button>
          </div>

          {/* Notes List */}
          <div className="notes-list">
            {filteredNotes.length === 0 ? (
              <div className="empty-state">
                {searchQuery ? "No notes found" : "No notes yet"}
              </div>
            ) : (
              <div className="notes-container">
                {filteredNotes.map((note) => (
                  <div
                    key={note.id}
                    onClick={() => handleNoteSelect(note.id)}
                    className={`note-item ${
                      selectedNoteId === note.id ? "selected" : ""
                    } ${isDarkMode ? "dark" : "light"}`}
                  >
                    <div className="note-content">
                      <div className="note-title">
                        {note.title || "Untitled Note"}
                      </div>
                      <div
                        className={`note-preview ${
                          selectedNoteId === note.id ? "selected" : ""
                        } ${isDarkMode ? "dark" : "light"}`}
                      >
                        {note.body || "No content"}
                      </div>
                      <div
                        className={`note-date ${
                          selectedNoteId === note.id ? "selected" : ""
                        } ${isDarkMode ? "dark" : "light"}`}
                      >
                        {new Date(note.timestamp).toLocaleDateString()}
                      </div>
                    </div>
                    <button
                      onClick={(e) => openEditModal(note, e)}
                      className={`edit-btn ${isDarkMode ? "dark" : "light"}`}
                      aria-label="Edit note"
                    >
                      ✏️
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Editor */}
        <div
          className={`editor ${
            isMobile && !selectedNoteId ? "mobile-hidden" : ""
          }`}
        >
          {selectedNote ? (
            <>
              {/* Editor Header */}
              <div className={`editor-header ${isDarkMode ? "dark" : "light"}`}>
                <div className="editor-header-left">
                  {isMobile && (
                    <button
                      onClick={handleBackToList}
                      className={`back-btn ${isDarkMode ? "dark" : "light"}`}
                      aria-label="Back to list"
                    >
                      ←
                    </button>
                  )}
                  <h2 className="editor-title">Edit Note</h2>
                </div>
                <button
                  onClick={() => deleteNote(selectedNote.id)}
                  className={`delete-btn ${isDarkMode ? "dark" : "light"}`}
                  aria-label="Delete note"
                >
                  🗑️
                </button>
              </div>

              {/* Editor Content */}
              <div className="editor-content">
                <input
                  type="text"
                  value={selectedNote.title}
                  onChange={(e) =>
                    updateNote(selectedNote.id, "title", e.target.value)
                  }
                  placeholder="Note title..."
                  className={`title-input ${isDarkMode ? "dark" : "light"}`}
                />
                <textarea
                  value={selectedNote.body}
                  onChange={(e) =>
                    updateNote(selectedNote.id, "body", e.target.value)
                  }
                  placeholder="Start writing your note..."
                  className={`body-textarea ${isDarkMode ? "dark" : "light"}`}
                />
              </div>
            </>
          ) : (
            <div className="empty-editor">
              <div className="empty-content">
                <div className="empty-icon">📝</div>
                <h3 className={`empty-title ${isDarkMode ? "dark" : "light"}`}>
                  Select a note to edit
                </h3>
                <p
                  className={`empty-description ${
                    isDarkMode ? "dark" : "light"
                  }`}
                >
                  Choose a note from the sidebar or create a new one
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="modal-overlay" onClick={closeEditModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className={`modal-header ${isDarkMode ? "dark" : "light"}`}>
              <h2 className="modal-title">Edit Note</h2>
              <button
                onClick={closeEditModal}
                className={`modal-close-btn ${isDarkMode ? "dark" : "light"}`}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <input
                type="text"
                value={editForm.title}
                onChange={(e) => handleEditFormChange("title", e.target.value)}
                placeholder="Note title..."
                className={`modal-title-input ${isDarkMode ? "dark" : "light"}`}
              />
              <textarea
                value={editForm.body}
                onChange={(e) => handleEditFormChange("body", e.target.value)}
                placeholder="Note content..."
                className={`modal-body-textarea ${
                  isDarkMode ? "dark" : "light"
                }`}
              />
            </div>
            <div className={`modal-footer ${isDarkMode ? "dark" : "light"}`}>
              <button
                onClick={closeEditModal}
                className={`modal-btn modal-btn-cancel ${
                  isDarkMode ? "dark" : "light"
                }`}
              >
                Cancel
              </button>
              <button
                onClick={saveEditedNote}
                className="modal-btn modal-btn-save"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
