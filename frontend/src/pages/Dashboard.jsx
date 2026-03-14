import { useEffect, useMemo, useState } from 'react';
import { Grid2X2, Layers, LayoutList, Sparkles, UploadCloud } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import NoteCard from '../components/NoteCard';
import UploadModal from '../components/UploadModal';

const MotionDiv = motion.div;

const Dashboard = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [compactMode, setCompactMode] = useState(false);

  useEffect(() => {
    const handleGlobalSearch = (e) => setSearchQuery(e.detail);
    const handleOpenUpload = () => setIsUploadModalOpen(true);
    const handleUiSettingsChanged = (e) => {
      setCompactMode(Boolean(e.detail?.compactCards));
    };

    const storedPreferences = localStorage.getItem('ui-preferences');
    if (storedPreferences) {
      setCompactMode(Boolean(JSON.parse(storedPreferences).compactCards));
    }

    window.addEventListener('global-search', handleGlobalSearch);
    window.addEventListener('open-upload', handleOpenUpload);
    window.addEventListener('ui-settings-changed', handleUiSettingsChanged);

    return () => {
      window.removeEventListener('global-search', handleGlobalSearch);
      window.removeEventListener('open-upload', handleOpenUpload);
      window.removeEventListener('ui-settings-changed', handleUiSettingsChanged);
    };
  }, []);

  const fetchNotes = async (query = '') => {
    try {
      setLoading(true);
      setError('');
      const endpoint = query ? `/notes/search?q=${encodeURIComponent(query)}` : '/notes';
      const response = await api.get(endpoint);
      setNotes(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load notes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchNotes(searchQuery);
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleDeleteNote = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    try {
      await api.delete(`/notes/${id}`);
      setNotes(notes.filter((note) => note._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete note');
    }
  };

  const onUploadSuccess = (newNote) => {
    setNotes([newNote, ...notes]);
  };

  const totalKeywords = useMemo(
    () => notes.reduce((count, note) => count + (note.keywords?.length || 0), 0),
    [notes]
  );

  const gridClass = viewMode === 'list'
    ? 'grid grid-cols-1 gap-4'
    : `grid grid-cols-1 ${compactMode ? 'xl:grid-cols-4 2xl:grid-cols-5 gap-4' : 'md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6'}`;

  return (
    <div className="space-y-6 pb-16 pt-2">
      <section className="surface-card overflow-hidden">
        <div className="grid gap-6 p-6 sm:p-8 xl:grid-cols-[1.6fr_0.9fr]">
          <div>
            <div className="chip mb-4 border-slate-900 bg-slate-900 text-white">
              <Sparkles className="h-3.5 w-3.5" />
              AI Notes Workspace
            </div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              {searchQuery ? `Results for "${searchQuery}"` : 'Your notes, refined.'}
            </h1>
            <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-slate-500 sm:text-base">
              {searchQuery
                ? 'Matching documents across file names, summaries, and extracted key concepts.'
                : 'A cleaner place to upload study material, extract the signal, and come back to the useful parts fast.'}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
            <div className="rounded-[22px] bg-stone-100 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Notes</p>
              <p className="mt-2 text-3xl font-black text-slate-900">{notes.length}</p>
            </div>
            <div className="rounded-[22px] bg-stone-100 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Keywords</p>
              <p className="mt-2 text-3xl font-black text-slate-900">{totalKeywords}</p>
            </div>
            <div className="rounded-[22px] bg-stone-100 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Mode</p>
              <p className="mt-2 text-lg font-black text-slate-900">{compactMode ? 'Compact' : 'Comfortable'}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="app-shell flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="segmented">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`segment ${viewMode === 'grid' ? 'segment-active' : ''}`}
            >
              <Grid2X2 className="mr-2 inline h-4 w-4" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`segment ${viewMode === 'list' ? 'segment-active' : ''}`}
            >
              <LayoutList className="mr-2 inline h-4 w-4" />
              List
            </button>
          </div>

          <div className="chip">
            {searchQuery ? 'Filtered view' : 'All notes'}
          </div>
          <div className="chip">
            {compactMode ? 'Compact cards from settings' : 'Relaxed spacing'}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsUploadModalOpen(true)}
          className="flat-btn-primary"
        >
          <UploadCloud className="h-4 w-4" />
          Upload note
        </button>
      </section>

      {error ? (
        <div className="rounded-[22px] border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
          {error}
        </div>
      ) : loading ? (
        <div className={gridClass}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="surface-card h-56 p-6">
              <div>
                <div className="mb-5 h-5 w-3/4 animate-pulse rounded-md bg-slate-100"></div>
                <div className="mb-6 space-y-3">
                  <div className="h-2.5 w-full animate-pulse rounded-full bg-slate-100"></div>
                  <div className="h-2.5 w-5/6 animate-pulse rounded-full bg-slate-100" style={{ animationDelay: '100ms' }}></div>
                  <div className="h-2.5 w-3/4 animate-pulse rounded-full bg-slate-100" style={{ animationDelay: '200ms' }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="surface-card flex min-h-[420px] flex-col items-center justify-center p-12 text-center">
          <div className="mb-5 rounded-[24px] bg-stone-100 p-5 shadow-sm">
            <Layers className="h-8 w-8 text-slate-500" />
          </div>
          <h3 className="mb-2 text-xl font-black text-slate-900">
            {searchQuery ? 'No documents found' : 'Your locker is empty'}
          </h3>
          <p className="mb-8 max-w-sm text-sm font-medium leading-relaxed text-slate-500">
            {searchQuery
              ? `We couldn't find anything matching "${searchQuery}". Try different keywords.`
              : 'Upload a PDF or text file to generate an intelligent AI study guide automatically.'}
          </p>
          {!searchQuery && (
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="flat-btn-primary"
            >
              Upload Document
            </button>
          )}
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className={gridClass}>
            {notes.map((note) => (
              <MotionDiv
                key={note._id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <NoteCard note={note} onDelete={handleDeleteNote} viewMode={viewMode} compactMode={compactMode} />
              </MotionDiv>
            ))}
          </div>
        </AnimatePresence>
      )}

      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={onUploadSuccess}
      />
    </div>
  );
};

export default Dashboard;
