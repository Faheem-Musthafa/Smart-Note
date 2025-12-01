import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Pin, Trash2, Edit2, Sparkles, Clock, ArrowRight } from 'lucide-react';
import { Note } from '../types';
import { HighlightText } from './HighlightText';

interface NoteCardProps {
  note: Note;
  searchQuery: string;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
  onPin: (id: string) => void;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note, searchQuery, onEdit, onDelete, onPin }) => {
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(note.updatedAt);

  return (
    <div 
      onClick={() => onEdit(note)}
      className={`group relative flex flex-col justify-between rounded-2xl p-6 transition-all duration-300 cursor-pointer h-full
      ${note.isPinned 
        ? 'bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 border-violet-200 dark:border-violet-900/50 shadow-lg shadow-violet-100/50 dark:shadow-none' 
        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-slate-900/50 hover:-translate-y-1'
      } border`}
    >
      
      {/* Pin Indicator */}
      <button
        onClick={(e) => { e.stopPropagation(); onPin(note.id); }}
        className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-300 z-10 ${
          note.isPinned 
            ? 'text-violet-600 bg-violet-50 dark:bg-violet-900/30 rotate-0 opacity-100' 
            : 'text-slate-400 hover:text-violet-500 hover:bg-slate-100 dark:hover:bg-slate-800 opacity-0 group-hover:opacity-100 -rotate-45 hover:rotate-0'
        }`}
        title={note.isPinned ? "Unpin note" : "Pin note"}
      >
        <Pin size={16} className={note.isPinned ? "fill-current" : ""} />
      </button>

      {/* Main Content Area */}
      <div>
        <h3 className={`text-lg font-bold mb-3 pr-8 leading-snug line-clamp-2 ${note.isPinned ? 'text-violet-900 dark:text-violet-100' : 'text-slate-900 dark:text-white'}`}>
          <HighlightText text={note.title} highlight={searchQuery} />
        </h3>

        <div className="prose prose-sm dark:prose-invert prose-p:text-slate-600 dark:prose-p:text-slate-400 mb-6 line-clamp-4 leading-relaxed font-normal text-[0.925rem]">
          <ReactMarkdown>{note.content}</ReactMarkdown>
        </div>
      </div>

      {/* Footer & Metadata */}
      <div className="mt-auto space-y-4">
        
        {/* AI Summary Badge */}
        {note.summary && (
            <div className="flex items-start gap-2 text-xs bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700/50">
                <Sparkles size={14} className="mt-0.5 text-violet-500 flex-shrink-0" />
                <span className="text-slate-600 dark:text-slate-300 leading-relaxed italic">{note.summary}</span>
            </div>
        )}

        {/* Tags & Mood */}
        {(note.tags || note.mood) && (
          <div className="flex flex-wrap gap-2 items-center">
            {note.moodEmoji && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-orange-50 text-orange-700 border border-orange-100 dark:bg-orange-500/10 dark:text-orange-200 dark:border-orange-500/20" title={note.mood}>
                <span>{note.moodEmoji}</span>
                <span className="capitalize">{note.mood}</span>
              </span>
            )}
            {note.tags?.slice(0, 3).map(tag => (
              <span key={tag} className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center text-xs font-medium text-slate-400 dark:text-slate-500">
            <Clock size={12} className="mr-1.5" />
            {formattedDate}
          </div>
          
          <div className="flex items-center gap-1">
             <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                <button
                onClick={(e) => { e.stopPropagation(); onEdit(note); }}
                className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                title="Edit"
                >
                <Edit2 size={15} />
                </button>
                <button
                onClick={(e) => { e.stopPropagation(); onDelete(note.id); }}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                title="Delete"
                >
                <Trash2 size={15} />
                </button>
             </div>
             <div className="group-hover:opacity-0 group-hover:hidden transition-all duration-200">
                 <div className="p-1.5 rounded-full bg-slate-50 dark:bg-slate-800">
                     <ArrowRight size={14} className="text-slate-300 dark:text-slate-600" />
                 </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};