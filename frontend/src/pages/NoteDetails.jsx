import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, CalendarDays, Key, Sparkles, FileText, Download } from 'lucide-react';
import api from '../api/axios';

const NoteDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchNoteDetails = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/notes/${id}`);
        setNote(response.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load document details. It might have been deleted.');
      } finally {
        setLoading(false);
      }
    };

    fetchNoteDetails();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this document permanently?')) return;

    try {
      setIsDeleting(true);
      await api.delete(`/notes/${id}`);
      navigate('/');
    } catch (err) {
      console.error(err);
      alert('Failed to delete document');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-4">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900"></div>
        <p className="text-sm font-semibold text-slate-500">Loading document...</p>
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-100 bg-red-50">
          <FileText className="h-6 w-6 text-red-500" />
        </div>
        <h2 className="mb-2 text-xl font-bold text-slate-900">Document Not Found</h2>
        <p className="mb-8 text-[15px] font-medium text-slate-500">{error}</p>
        <button onClick={() => navigate('/')} className="flat-btn-primary">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </button>
      </div>
    );
  }

  const formattedDate = new Date(note.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="mx-auto mt-4 max-w-5xl pb-24">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button onClick={() => navigate('/')} className="flat-btn-secondary self-start">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>

        <div className="flex gap-3">
          {note.fileUrl && (
            <a href={note.fileUrl} target="_blank" rel="noopener noreferrer" className="flat-btn-secondary">
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Original File</span>
            </a>
          )}
          <button onClick={handleDelete} disabled={isDeleting} className="flat-btn-danger">
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">{isDeleting ? 'Deleting...' : 'Delete'}</span>
          </button>
        </div>
      </div>

      <div className="surface-card mb-10 p-7 sm:p-9">
        <div className="mb-5 text-6xl">
          {note.fileType === 'application/pdf' ? '📕' : '📄'}
        </div>

        <h1 className="mb-6 text-4xl font-black leading-tight tracking-tight text-slate-900">
          {note.fileName}
        </h1>

        <div className="mt-2 grid max-w-3xl gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div className="grid grid-cols-3 items-center text-sm">
            <div className="flex items-center gap-2 font-semibold text-slate-400">
              <CalendarDays className="h-4 w-4" />
              Created
            </div>
            <div className="col-span-2 font-medium text-slate-700">
              {formattedDate}
            </div>
          </div>
          <div className="grid grid-cols-3 items-center text-sm">
            <div className="flex items-center gap-2 font-semibold text-slate-400">
              <Key className="h-4 w-4" />
              Tags
            </div>
            <div className="col-span-2 flex flex-wrap gap-1.5">
              {note.keywords && note.keywords.length > 0 ? (
                note.keywords.map((keyword, i) => (
                  <span key={i} className="rounded-full border border-slate-200 bg-stone-50 px-3 py-1 text-xs font-bold text-slate-600">
                    {keyword}
                  </span>
                ))
              ) : (
                <span className="text-slate-400">None</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-12">
        <section>
          <div className="mb-5 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-slate-900" />
            <h2 className="text-xl font-black text-slate-900">AI Summary</h2>
          </div>

          <div className="surface-card p-7 sm:p-9">
            {note.summary ? (
              <p className="whitespace-pre-wrap text-[17px] font-medium leading-relaxed text-slate-700">
                {note.summary}
              </p>
            ) : (
              <p className="font-medium text-slate-500">Summary generation failed or is pending.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default NoteDetails;
