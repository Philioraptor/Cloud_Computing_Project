import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, FileText, Trash2 } from 'lucide-react';

const NoteCard = ({ note, onDelete, viewMode = 'grid', compactMode = false }) => {
  const formattedDate = new Date(note.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const isList = viewMode === 'list';

  return (
    <div className={`surface-card group flex h-full flex-col transition-all duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_16px_40px_rgba(15,23,42,0.08)] ${isList ? 'p-5 sm:flex-row sm:items-start sm:gap-5' : compactMode ? 'min-h-[220px] p-5' : 'min-h-[250px] p-6'}`}>
      <div className={`flex items-start justify-between ${isList ? 'sm:w-[320px]' : 'mb-4'}`}>
        <Link
          to={`/notes/${note._id}`}
          className="group/link flex flex-1 items-start gap-3 rounded-lg text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
        >
          <div className="mt-0.5 rounded-2xl bg-stone-100 p-3 text-slate-700 transition-colors group-hover/link:bg-slate-900 group-hover/link:text-white">
            <FileText className="h-[18px] w-[18px]" />
          </div>
          <div className="min-w-0 flex-1 pr-2">
            <div className="mb-2 flex items-center gap-2">
              <span className="chip border-slate-200 bg-stone-50 px-2.5 py-1 text-[10px] uppercase tracking-[0.15em] text-slate-400">
                {note.fileType === 'application/pdf' ? 'PDF' : 'TXT'}
              </span>
            </div>
            <h3 className="line-clamp-2 text-[16px] font-black leading-snug transition-colors group-hover/link:text-slate-700" title={note.fileName}>
              {note.fileName}
            </h3>
          </div>
        </Link>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete(note._id);
          }}
          className="flex-shrink-0 rounded-xl p-2 text-slate-300 transition-all hover:bg-red-50 hover:text-red-600 focus:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-red-500 sm:opacity-0 sm:group-hover:opacity-100"
          title="Delete document"
        >
          <Trash2 className="h-[18px] w-[18px]" />
        </button>
      </div>

      <Link to={`/notes/${note._id}`} className={`flex flex-1 flex-col ${isList ? '' : 'pt-1'}`}>
        <p className={`text-[14px] font-medium leading-relaxed text-slate-500 ${isList ? 'line-clamp-2 sm:pr-6' : compactMode ? 'mb-4 line-clamp-3' : 'mb-5 line-clamp-4'}`}>
          {note.summary || 'Pending AI Extraction. Check back shortly.'}
        </p>

        {note.keywords && note.keywords.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-2">
            {note.keywords.slice(0, 3).map((keyword, index) => (
              <span key={index} className="rounded-full border border-slate-200 bg-stone-50 px-3 py-1 text-[11px] font-bold text-slate-600">
                {keyword}
              </span>
            ))}
            {note.keywords.length > 3 && (
              <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-500">
                +{note.keywords.length - 3}
              </span>
            )}
          </div>
        )}
      </Link>

      <div className={`flex items-center justify-between ${isList ? 'mt-4 border-t border-slate-100 pt-4 sm:ml-5 sm:w-[180px] sm:flex-col sm:items-end sm:justify-between sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0' : 'mt-4 border-t border-slate-100 pt-4'}`}>
        <div className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-400">
          <Calendar className="h-3.5 w-3.5" />
          {formattedDate}
        </div>
        <span className="mt-0 inline-flex items-center gap-1 text-[12px] font-bold text-slate-700 sm:mt-3">
          Open note
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  );
};

export default NoteCard;
