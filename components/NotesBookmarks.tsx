
import React from 'react';
import { Note, Bookmark, Translation } from '../types';

interface NotesBookmarksProps {
  notes: Note[];
  bookmarks: Bookmark[];
  isDarkMode: boolean;
  onDeleteNote: (id: string) => void;
  onDeleteBookmark: (id: string) => void;
  view: 'notes' | 'bookmarks';
}

const NotesBookmarks: React.FC<NotesBookmarksProps> = ({ notes, bookmarks, isDarkMode, onDeleteNote, onDeleteBookmark, view }) => {
  return (
    <div className={`h-full overflow-y-auto p-6 ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-gray-900'}`}>
      <div className="max-w-4xl mx-auto">
        <h2 className={`text-3xl font-bold mb-8 ${isDarkMode ? 'text-white' : 'text-blue-950'}`}>
          {view === 'notes' ? 'My Study Notes' : 'Saved Bookmarks'}
        </h2>

        {view === 'notes' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {notes.length === 0 ? (
              <p className="text-gray-500 col-span-full py-12 text-center">No notes yet. Start chatting to save insights!</p>
            ) : (
              notes.map(note => (
                <div key={note.id} className={`p-6 rounded-2xl border relative group transition-all hover:shadow-md ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
                  <button 
                    onClick={() => onDeleteNote(note.id)}
                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-lg hover:bg-red-50 text-red-500"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-xl text-blue-900 dark:text-blue-400">{note.verse || 'General Note'}</h3>
                    <span className="text-xs text-gray-400 font-medium">{new Date(note.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>{note.content}</p>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {bookmarks.length === 0 ? (
              <p className="text-gray-500 py-12 text-center">No bookmarks saved. Add verses from chat responses.</p>
            ) : (
              bookmarks.map(bm => (
                <div key={bm.id} className={`flex items-center justify-between p-5 rounded-2xl border transition-all hover:shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-full bg-blue-900 flex items-center justify-center text-white font-bold text-lg">
                      {bm.verse.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-xl bible-font text-blue-950 dark:text-blue-100">{bm.verse}</h3>
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-bold tracking-wide uppercase">{bm.translation} Translation</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => onDeleteBookmark(bm.id)}
                    className="p-3 rounded-xl hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesBookmarks;
