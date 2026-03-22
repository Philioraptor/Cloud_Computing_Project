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
    <div className={`glass-card group flex h-full flex-col ${isList ? 'p-6 sm:flex-row sm:items-start sm:gap-6' : compactMode ? 'min-h-[200px] p-5' : 'min-h-[260px] p-6'}`}>
      <div className={`flex items-start justify-between ${isList ? 'sm:w-[320px]' : 'mb-5'}`}>
        <Link
          to={`/notes/${note._id}`}
          className="group/link flex flex-1 items-start gap-4 rounded-xl text-slate-900 outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20"
        >
          <div className="mt-0.5 rounded-2xl bg-indigo-50/50 p-3.5 text-indigo-600 shadow-sm backdrop-blur-md transition-all duration-300 group-hover/link:bg-indigo-600 group-hover/link:text-white group-hover/link:shadow-md group-hover/link:scale-105">
            <FileText className="h-[20px] w-[20px]" />
          </div>
          <div className="min-w-0 flex-1 pr-2">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500">
              <span className="bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
                {note.fileType === 'application/pdf' ? 'PDF' : 'TXT'}
              </span>
            </div>
            <h3 className="line-clamp-2 text-[17px] font-black leading-snug tracking-tight transition-colors duration-300 group-hover/link:text-indigo-600" title={note.fileName}>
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
          className="flex-shrink-0 rounded-[14px] p-2.5 text-slate-300 backdrop-blur-sm transition-all duration-300 hover:bg-red-50 hover:text-red-600 hover:shadow-sm focus:opacity-100 outline-none focus-visible:ring-4 focus-visible:ring-red-500/30 sm:opacity-0 sm:group-hover:opacity-100"
          title="Delete document"
        >
          <Trash2 className="h-[18px] w-[18px]" />
        </button>
      </div>

      <Link to={`/notes/${note._id}`} className={`flex flex-1 flex-col ${isList ? '' : 'pt-1'}`}>
        <p className={`text-[15px] font-medium leading-relaxed text-slate-600 ${isList ? 'line-clamp-2 sm:pr-6' : compactMode ? 'mb-4 line-clamp-2' : 'mb-6 line-clamp-3'}`}>
          {note.summary || 'Pending AI Extraction. Check back shortly.'}
        </p>

        {note.keywords && note.keywords.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-2">
            {note.keywords.slice(0, 3).map((keyword, index) => (
              <span key={index} className="rounded-full border border-white/60 bg-white/50 px-3.5 py-1.5 text-[11px] font-bold tracking-wide text-slate-700 shadow-sm backdrop-blur-md">
                {keyword}
              </span>
            ))}
            {note.keywords.length > 3 && (
              <span className="rounded-full border border-white/60 bg-white/30 px-3.5 py-1.5 text-[11px] font-bold text-slate-500 backdrop-blur-md">
                +{note.keywords.length - 3}
              </span>
            )}
          </div>
        )}
      </Link>

      <div className={`flex items-center justify-between ${isList ? 'mt-5 border-t border-slate-200/50 pt-5 sm:ml-6 sm:w-[180px] sm:flex-col sm:items-end sm:justify-between sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0' : 'mt-6 border-t border-slate-200/50 pt-5'}`}>
        <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-400">
          <Calendar className="h-4 w-4" />
          {formattedDate}
        </div>
        <span className="mt-0 inline-flex items-center gap-1.5 text-[13px] font-bold text-slate-900 transition-transform duration-300 group-hover:translate-x-1 sm:mt-3">
          Open<ArrowUpRight className="h-4 w-4 text-indigo-500" />
        </span>
      </div>
    </div>
  );
};

export default NoteCard;
