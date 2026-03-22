import { useEffect, useMemo, useState } from 'react';
import { Grid2X2, Layers, LayoutList, Sparkles, UploadCloud, Search } from 'lucide-react';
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
    ? 'grid grid-cols-1 gap-5'
    : `grid grid-cols-1 ${compactMode ? 'xl:grid-cols-4 2xl:grid-cols-5 gap-5' : 'md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-6 hover:gap-8 transition-all duration-300'}`;

  return (
    <div className="space-y-8 pb-20 pt-4 animate-fade-in relative z-10 w-full">
      {/* Decorative background elements for dashboard */}
      <div className="absolute top-0 right-0 -z-10 w-96 h-96 bg-purple-400/20 rounded-full blur-[100px] animate-pulse-glow" />
      <div className="absolute top-40 left-10 -z-10 w-72 h-72 bg-indigo-400/20 rounded-full blur-[80px] animate-float" />
      
      <section className="app-shell relative overflow-hidden p-8 sm:p-10">
        <div className="relative z-10 grid gap-8 xl:grid-cols-[1.6fr_1fr] items-center">
          <div>
            <div className="inline-flex cursor-default items-center gap-2 rounded-full border border-indigo-200/50 bg-indigo-50/50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-indigo-700 shadow-sm backdrop-blur-md transition-transform hover:scale-105 mb-6">
              <Sparkles className="h-4 w-4 animate-pulse-glow" />
              Semantic Search Active
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl lg:text-6xl mb-4 bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800 bg-clip-text text-transparent">
              {searchQuery ? `Results for "${searchQuery}"` : 'Your Notes, Evolved.'}
            </h1>
            <p className="max-w-xl text-base font-medium leading-relaxed text-slate-500 sm:text-lg">
              {searchQuery
                ? 'Semantically matching documents across concepts, summaries, and extracted vectors.'
                : 'A premium workspace to upload study material, extract the core signal with AI, and find exactly what you need.'}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
            <div className="glass-card flex items-center justify-between p-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-1">Documents</p>
                <p className="text-3xl font-black text-slate-800">{notes.length}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500">
                <Layers className="h-6 w-6" />
              </div>
            </div>
            <div className="glass-card flex items-center justify-between p-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-1">Keywords</p>
                <p className="text-3xl font-black text-slate-800">{totalKeywords}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-500">
                <Sparkles className="h-6 w-6" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="glass-card flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-4">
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
        </div>

        <button
          type="button"
          onClick={() => setIsUploadModalOpen(true)}
          className="btn-glowing"
        >
          <UploadCloud className="h-5 w-5" />
          Upload Document
        </button>
      </section>

      {error ? (
        <div className="rounded-[24px] border border-red-200/60 bg-red-50/60 p-6 text-sm font-semibold text-red-600 backdrop-blur-md shadow-sm">
          {error}
        </div>
      ) : loading ? (
        <div className={gridClass}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-card h-[260px] p-6 flex flex-col">
              <div className="flex-1">
                <div className="mb-6 h-6 w-3/4 animate-pulse rounded-lg bg-slate-200/50"></div>
                <div className="mb-6 space-y-4">
                  <div className="h-3 w-full animate-pulse rounded-full bg-slate-200/50"></div>
                  <div className="h-3 w-5/6 animate-pulse rounded-full bg-slate-200/50" style={{ animationDelay: '100ms' }}></div>
                  <div className="h-3 w-3/4 animate-pulse rounded-full bg-slate-200/50" style={{ animationDelay: '200ms' }}></div>
                </div>
              </div>
              <div className="mt-auto flex gap-2">
                <div className="h-6 w-16 animate-pulse rounded-full bg-slate-200/50"></div>
                <div className="h-6 w-20 animate-pulse rounded-full bg-slate-200/50"></div>
              </div>
            </div>
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div className="app-shell flex lg:min-h-[500px] flex-col items-center justify-center p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-indigo-50/30"></div>
          <div className="mb-8 rounded-[32px] bg-white/80 p-6 shadow-xl backdrop-blur-md animate-levitate border border-white">
            <Layers className="h-12 w-12 text-indigo-500" />
          </div>
          <h3 className="mb-4 text-3xl font-black tracking-tight text-slate-800">
            {searchQuery ? 'No documents found' : 'Your Locker is Empty'}
          </h3>
          <p className="mb-10 max-w-md text-base font-medium leading-relaxed text-slate-500">
            {searchQuery
              ? `We couldn't find a semantic match for "${searchQuery}". Try different conceptual searches.`
              : 'Upload a PDF or text file to let our AI models automatically generate an intelligent study guide, and index it for vector search.'}
          </p>
          {!searchQuery && (
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="btn-glowing px-8 py-4 text-lg shadow-indigo-500/50"
            >
              Start Uploading
            </button>
          )}
        </div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className={gridClass}>
            {notes.map((note, index) => (
              <MotionDiv
                key={note._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4, delay: index * 0.05, ease: [0.23, 1, 0.32, 1] }}
                className="h-full"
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
