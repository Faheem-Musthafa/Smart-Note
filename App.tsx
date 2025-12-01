import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Moon, 
  Sun, 
  Download, 
  SortDesc, 
  SortAsc,
  Sparkles,
  Command
} from 'lucide-react';
import { Note, NoteFormData, SortOrder } from './types';
import { NoteCard } from './components/NoteCard';
import { NoteEditor } from './components/NoteEditor';
import { generateNoteMetadata } from './services/geminiService';

const LOCAL_STORAGE_KEY = 'smart_notes_pro_data';
const THEME_KEY = 'smart_notes_theme';

const App: React.FC = () => {
  // State
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Initialize
  useEffect(() => {
    // Load Notes
    const savedNotes = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes));
      } catch (e) {
        console.error("Failed to parse notes", e);
      }
    }

    // Load Theme
    const savedTheme = localStorage.getItem(THEME_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    // Scroll listener for navbar
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Persistence
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Actions
  const handleSaveNote = async (data: NoteFormData) => {
    setIsProcessing(true);
    
    // AI Enhancement Step
    let aiData = null;
    if (data.content.length > 10) {
      aiData = await generateNoteMetadata(data.title, data.content);
    }

    if (!aiData && data.content.length > 0) {
        aiData = {
            summary: data.content.slice(0, 50) + "...",
            tags: ["Draft"],
            mood: "Neutral",
            moodEmoji: "📝"
        };
    }

    const timestamp = Date.now();

    if (editingNote) {
      setNotes(prev => prev.map(n => 
        n.id === editingNote.id 
          ? { 
              ...n, 
              ...data, 
              updatedAt: timestamp,
              ...(aiData ? aiData : {})
            } 
          : n
      ));
    } else {
      const newNote: Note = {
        id: crypto.randomUUID(),
        title: data.title || 'Untitled',
        content: data.content,
        isPinned: false,
        createdAt: timestamp,
        updatedAt: timestamp,
        ...(aiData ? aiData : {})
      };
      setNotes(prev => [newNote, ...prev]);
    }

    setIsProcessing(false);
    setIsEditorOpen(false);
    setEditingNote(null);
  };

  const handleDeleteNote = (id: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const handlePinNote = (id: string) => {
    setNotes(prev => prev.map(n => 
      n.id === id ? { ...n, isPinned: !n.isPinned } : n
    ));
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(notes, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "smart_notes_backup.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Filter & Sort Logic
  const filteredAndSortedNotes = useMemo(() => {
    let result = notes.filter(note => {
      const q = searchQuery.toLowerCase();
      return (
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q) ||
        note.tags?.some(tag => tag.toLowerCase().includes(q))
      );
    });

    result.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      if (sortOrder === 'newest') return b.updatedAt - a.updatedAt;
      return a.updatedAt - b.updatedAt;
    });

    return result;
  }, [notes, searchQuery, sortOrder]);

  return (
    <div className="min-h-screen relative bg-slate-50 dark:bg-slate-950 transition-colors duration-300 font-sans selection:bg-violet-500/30">
      
      {/* Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-violet-200/30 dark:bg-violet-900/10 blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-blue-200/30 dark:bg-blue-900/10 blur-[100px]" />
      </div>

      {/* Navbar */}
      <div className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 border-b ${scrolled ? 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-slate-200/60 dark:border-slate-800/60 shadow-sm py-3' : 'bg-transparent border-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2.5 group cursor-pointer">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 shadow-lg shadow-violet-500/20 group-hover:shadow-violet-500/40 transition-all duration-300 group-hover:scale-105">
                <Sparkles className="text-white h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 leading-tight">
                  SmartNotes
                </span>
                <span className="text-[10px] font-semibold tracking-wider text-violet-600 dark:text-violet-400 uppercase">Pro</span>
              </div>
            </div>

            {/* Center Search (Desktop) */}
            <div className="hidden md:flex flex-1 max-w-lg mx-8">
              <div className="relative w-full group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-400 group-focus-within:text-violet-500 transition-colors" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-11 pr-4 py-2.5 bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-full text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all shadow-sm group-hover:shadow-md"
                  placeholder="Search your mind..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                  <span className="text-xs text-slate-400 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5">/</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 sm:gap-3">
              <div className="hidden sm:flex items-center gap-1 bg-white dark:bg-slate-900/50 p-1 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm">
                 <button
                  onClick={() => setSortOrder('newest')}
                  className={`p-2 rounded-full transition-all duration-200 ${sortOrder === 'newest' ? 'bg-slate-100 dark:bg-slate-800 text-violet-600 dark:text-violet-400 shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                  title="Newest first"
                >
                  <SortDesc size={18} />
                </button>
                <button
                  onClick={() => setSortOrder('oldest')}
                  className={`p-2 rounded-full transition-all duration-200 ${sortOrder === 'oldest' ? 'bg-slate-100 dark:bg-slate-800 text-violet-600 dark:text-violet-400 shadow-sm' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                  title="Oldest first"
                >
                  <SortAsc size={18} />
                </button>
              </div>

              <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block mx-1"></div>

              <button
                onClick={handleExport}
                className="p-2.5 text-slate-500 hover:bg-white hover:shadow-md hover:text-violet-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white rounded-full transition-all duration-300"
                title="Export JSON"
              >
                <Download size={20} />
              </button>

              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2.5 text-slate-500 hover:bg-white hover:shadow-md hover:text-yellow-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-yellow-400 rounded-full transition-all duration-300"
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              <button
                onClick={() => {
                  setEditingNote(null);
                  setIsEditorOpen(true);
                }}
                className="ml-2 flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full font-medium shadow-lg shadow-slate-900/20 dark:shadow-white/10 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 active:scale-95"
              >
                <Plus size={18} />
                <span className="hidden sm:inline">New Note</span>
              </button>
            </div>
          </div>
          
          {/* Mobile Search */}
          <div className="md:hidden mt-4 pb-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                className="w-full bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-12 min-h-screen">
        
        {/* Header Stats / Filters (Optional visual flair) */}
        {notes.length > 0 && (
            <div className="mb-8 flex items-end justify-between animate-fade-in">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Your Notes</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">
                        {filteredAndSortedNotes.length} {filteredAndSortedNotes.length === 1 ? 'note' : 'notes'} found
                    </p>
                </div>
            </div>
        )}

        {filteredAndSortedNotes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-max">
            {filteredAndSortedNotes.map((note, index) => (
              <div 
                key={note.id} 
                className="animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <NoteCard
                  note={note}
                  searchQuery={searchQuery}
                  onEdit={(n) => {
                    setEditingNote(n);
                    setIsEditorOpen(true);
                  }}
                  onDelete={handleDeleteNote}
                  onPin={handlePinNote}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center pt-20 text-center animate-fade-in">
            <div className="relative mb-8 group">
                <div className="absolute inset-0 bg-violet-500/20 blur-2xl rounded-full group-hover:bg-violet-500/30 transition-all duration-500" />
                <div className="relative bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-700">
                    {searchQuery ? <Search size={48} className="text-slate-300 dark:text-slate-600" /> : <Command size={48} className="text-slate-300 dark:text-slate-600" />}
                </div>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
              {searchQuery ? 'No results found' : 'Start your journey'}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-md text-lg leading-relaxed">
              {searchQuery 
                ? `We couldn't find any matches for "${searchQuery}". Maybe try a broader term?`
                : 'Capture ideas, organize thoughts, and let AI do the rest. Create your first note now.'}
            </p>
            {!searchQuery && (
                <button
                    onClick={() => setIsEditorOpen(true)}
                    className="mt-8 px-8 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-full font-semibold shadow-lg shadow-violet-500/30 hover:shadow-violet-500/50 hover:-translate-y-1 transition-all duration-300"
                >
                    Create First Note
                </button>
            )}
          </div>
        )}
      </main>

      {/* Editor Modal */}
      <NoteEditor
        isOpen={isEditorOpen}
        initialData={editingNote ? { title: editingNote.title, content: editingNote.content } : undefined}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingNote(null);
        }}
        onSave={handleSaveNote}
        isProcessing={isProcessing}
      />
    </div>
  );
};

export default App;