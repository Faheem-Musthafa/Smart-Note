import React, { useState, useEffect } from 'react';
import { X, Save, Wand2, Loader2 } from 'lucide-react';
import { NoteFormData } from '../types';

interface NoteEditorProps {
  isOpen: boolean;
  initialData?: NoteFormData;
  onClose: () => void;
  onSave: (data: NoteFormData) => void;
  isProcessing: boolean;
}

export const NoteEditor: React.FC<NoteEditorProps> = ({ 
  isOpen, 
  initialData, 
  onClose, 
  onSave,
  isProcessing 
}) => {
  const [formData, setFormData] = useState<NoteFormData>({ title: '', content: '' });

  useEffect(() => {
    if (isOpen && initialData) {
      setFormData(initialData);
    } else if (isOpen) {
      setFormData({ title: '', content: '' });
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div 
        className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md z-10">
          <h2 className="text-sm font-semibold tracking-wide text-slate-500 dark:text-slate-400 uppercase">
            {initialData ? 'Edit Note' : 'Drafting'}
          </h2>
          <div className="flex items-center gap-2">
             <button 
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 rounded-full transition-colors"
            >
                <X size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 flex flex-col gap-6 overflow-y-auto custom-scrollbar bg-white dark:bg-slate-900">
          <div>
            <input
              type="text"
              placeholder="Give your idea a title..."
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full text-3xl sm:text-4xl font-bold placeholder-slate-300 dark:placeholder-slate-700 border-none outline-none bg-transparent text-slate-900 dark:text-white tracking-tight"
              autoFocus
            />
          </div>
          <div className="flex-grow min-h-[300px]">
            <textarea
              placeholder="Start writing... Use Markdown for styling."
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              className="w-full h-full min-h-[300px] resize-none border-none outline-none bg-transparent text-lg text-slate-700 dark:text-slate-300 leading-relaxed font-sans placeholder-slate-300 dark:placeholder-slate-700"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:px-8 sm:py-5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <div className="hidden sm:block text-xs text-slate-400 font-medium">
                Markdown supported • AI Auto-tagging enabled
            </div>
            <div className="flex gap-3 w-full sm:w-auto justify-end">
                <button
                    onClick={onClose}
                    className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-white dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 rounded-xl transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                >
                    Cancel
                </button>
                <button
                    onClick={() => onSave(formData)}
                    disabled={(!formData.title.trim() && !formData.content.trim()) || isProcessing}
                    className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 rounded-xl font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                    {isProcessing ? (
                    <>
                        <Loader2 size={18} className="animate-spin" />
                        <span>Processing...</span>
                    </>
                    ) : (
                    <>
                        {initialData ? <Save size={18} /> : <Wand2 size={18} />}
                        <span>{initialData ? 'Save Changes' : 'Create Note'}</span>
                    </>
                    )}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};