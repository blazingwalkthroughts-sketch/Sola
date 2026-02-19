
import React, { useState, useEffect, useRef } from 'react';
import { Translation } from '../types';
import { WEB_GENESIS } from '../data/bible/web_genesis';
import { WEB_EXODUS } from '../data/bible/web_exodus';
import { ICONS } from '../constants';

interface BibleReaderProps {
  isDarkMode: boolean;
  translation: Translation;
  onAddBookmark: (verse: string) => void;
  onAddNote: (verse: string, content: string) => void;
  onAskSola: (text: string, verse?: string) => void;
}

const BIBLE_BOOKS = [
  { name: 'Genesis', chapters: 50, data: WEB_GENESIS },
  { name: 'Exodus', chapters: 40, data: WEB_EXODUS },
  // Placeholder for other books
  { name: 'Leviticus', chapters: 27, data: null },
  { name: 'Numbers', chapters: 36, data: null },
  { name: 'Deuteronomy', chapters: 34, data: null },
];

interface SelectionMenu {
  text: string;
  verse: string;
  x: number;
  y: number;
}

const BibleReader: React.FC<BibleReaderProps> = ({ 
  isDarkMode, 
  translation,
  onAddBookmark,
  onAddNote,
  onAskSola
}) => {
  const [selectedBook, setSelectedBook] = useState(BIBLE_BOOKS[0]);
  const [chapter, setChapter] = useState(1);
  const [selectionMenu, setSelectionMenu] = useState<SelectionMenu | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Scroll to top when chapter changes
  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [chapter, selectedBook]);

  // Handle outside click to close menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setSelectionMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentChapterData = selectedBook.data ? selectedBook.data[chapter - 1] : null;

  const handleNext = () => {
    if (chapter < selectedBook.chapters) {
      setChapter(chapter + 1);
    }
  };

  const handlePrev = () => {
    if (chapter > 1) {
      setChapter(chapter - 1);
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim();

    if (selectedText && selectedText.length > 0) {
      const range = selection?.getRangeAt(0);
      const rect = range?.getBoundingClientRect();
      
      // Try to identify the verse from the target element or parent
      let verseRef = `${selectedBook.name} ${chapter}`;
      const parentElement = selection?.anchorNode?.parentElement;
      const verseSpan = parentElement?.closest('[data-verse]');
      if (verseSpan) {
        verseRef = verseSpan.getAttribute('data-verse') || verseRef;
      }

      if (rect) {
        setSelectionMenu({
          text: selectedText,
          verse: verseRef,
          x: rect.left + rect.width / 2,
          y: rect.top + window.scrollY - 10
        });
      }
    } else {
      setTimeout(() => setSelectionMenu(null), 10);
    }
  };

  const handleAction = (type: 'bookmark' | 'note' | 'ask') => {
    if (!selectionMenu) return;

    switch (type) {
      case 'bookmark':
        onAddBookmark(selectionMenu.verse);
        break;
      case 'note':
        onAddNote(selectionMenu.verse, `Study note for "${selectionMenu.text}" - `);
        break;
      case 'ask':
        onAskSola(selectionMenu.text, selectionMenu.verse);
        break;
    }
    setSelectionMenu(null);
    window.getSelection()?.removeAllRanges();
  };

  // Generate an array of chapter numbers [1, 2, 3, ...]
  const chapterOptions = Array.from({ length: selectedBook.chapters }, (_, i) => i + 1);

  return (
    <div className={`h-full flex flex-col relative ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-white text-gray-900'}`} onMouseUp={handleMouseUp}>
      
      {/* Universal Study Toolkit Menu - All three tools shown only in Bible Reader view */}
      {selectionMenu && (
        <div 
          ref={menuRef}
          className="fixed z-[100] -translate-x-1/2 -translate-y-full mb-4 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200"
          style={{ top: selectionMenu.y, left: selectionMenu.x }}
        >
          <button 
            onClick={() => handleAction('bookmark')}
            className="flex items-center gap-2 px-4 py-2.5 bg-sola-600 text-white rounded-full shadow-xl hover:bg-sola-700 transition-all active:scale-95 group border border-white/10"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">Bookmark</span>
          </button>
          
          <button 
            onClick={() => handleAction('note')}
            className="flex items-center gap-2 px-4 py-2.5 bg-sola-600 text-white rounded-full shadow-xl hover:bg-sola-700 transition-all active:scale-95 group border border-white/10"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">Study Notes</span>
          </button>

          <button 
            onClick={() => handleAction('ask')}
            className="flex items-center gap-2 px-4 py-2.5 bg-sola-600 text-white rounded-full shadow-xl hover:bg-sola-700 transition-all active:scale-95 group border border-white/10"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">Ask Sola</span>
          </button>
        </div>
      )}

      {/* Dynamic Header */}
      <div className={`p-4 border-b flex items-center justify-between z-10 ${isDarkMode ? 'bg-slate-900/80 border-slate-800 backdrop-blur-md' : 'bg-white border-gray-100 shadow-sm'}`}>
        <div className="flex items-center gap-3">
          {/* Book Selector */}
          <div className="relative group">
            <select 
              value={selectedBook.name}
              onChange={(e) => {
                const book = BIBLE_BOOKS.find(b => b.name === e.target.value);
                if (book) {
                  setSelectedBook(book);
                  setChapter(1);
                }
              }}
              className={`appearance-none pl-4 pr-10 py-2 rounded-xl border-2 outline-none font-black text-xs uppercase tracking-widest transition-all cursor-pointer ${
                isDarkMode 
                  ? 'bg-slate-950 border-slate-800 text-sola-400 focus:border-sola-600' 
                  : 'bg-gray-50 border-gray-100 text-sola-600 focus:border-sola-300'
              }`}
            >
              {BIBLE_BOOKS.map(b => (
                <option key={b.name} value={b.name}>{b.name}</option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-sola-600 opacity-50">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Chapter Selector */}
          <div className="relative group">
            <select 
              value={chapter}
              onChange={(e) => setChapter(parseInt(e.target.value, 10))}
              className={`appearance-none pl-4 pr-10 py-2 rounded-xl border-2 outline-none font-black text-xs uppercase tracking-widest transition-all cursor-pointer ${
                isDarkMode 
                  ? 'bg-slate-950 border-slate-800 text-sola-400 focus:border-sola-600' 
                  : 'bg-gray-50 border-gray-100 text-sola-600 focus:border-sola-300'
              }`}
            >
              {chapterOptions.map(c => (
                <option key={c} value={c}>Chapter {c}</option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-sola-600 opacity-50">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          {/* Sequential Navigation Buttons */}
          <div className="flex items-center gap-1 ml-1">
            <button 
              onClick={handlePrev}
              disabled={chapter <= 1}
              className="p-2 rounded-lg hover:bg-sola-50 dark:hover:bg-slate-800 disabled:opacity-20 transition-colors"
              title="Previous Chapter"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button 
              onClick={handleNext}
              disabled={chapter >= selectedBook.chapters}
              className="p-2 rounded-lg hover:bg-sola-50 dark:hover:bg-slate-800 disabled:opacity-20 transition-colors"
              title="Next Chapter"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={`hidden md:block px-4 py-2 rounded-full border text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'border-slate-800 text-slate-500' : 'border-gray-100 text-gray-400'}`}>
            {translation} Translation
          </div>
        </div>
      </div>

      {/* Reader Content */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-6 py-12 scrollbar-hide">
        <div className="max-w-2xl mx-auto">
          {currentChapterData ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <header className="text-center mb-16">
                <h1 className="text-5xl font-black logo-font mb-4 tracking-tighter text-slate-800 dark:text-white uppercase">
                  {selectedBook.name} <span className="text-sola-600">{chapter}</span>
                </h1>
                <div className="h-1 w-24 bg-sola-600/20 mx-auto rounded-full" />
              </header>

              <div className="space-y-6 bible-font text-xl leading-[1.8] text-slate-700 dark:text-slate-200">
                {currentChapterData.map((verseText, index) => (
                  <span 
                    key={index} 
                    className="inline group" 
                    data-verse={`${selectedBook.name} ${chapter}:${index + 1}`}
                  >
                    <sup className="text-[10px] font-black text-sola-600/40 group-hover:text-sola-600 transition-colors pr-1.5 align-baseline select-none">
                      {index + 1}
                    </sup>
                    {verseText}{' '}
                  </span>
                ))}
              </div>

              {/* Navigation Footer */}
              <div className="mt-24 pt-12 border-t border-gray-100 dark:border-slate-800 flex justify-between items-center pb-12">
                <button 
                  onClick={handlePrev}
                  disabled={chapter <= 1}
                  className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                    isDarkMode ? 'bg-slate-900 hover:bg-slate-800 text-slate-400' : 'bg-gray-50 hover:bg-gray-100 text-slate-500'
                  } disabled:opacity-0`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
                  Previous
                </button>
                <button 
                  onClick={handleNext}
                  disabled={chapter >= selectedBook.chapters}
                  className="flex items-center gap-3 px-10 py-4 rounded-2xl bg-sola-600 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-sola-600/20 hover:bg-sola-700 hover:-translate-y-1 transition-all disabled:opacity-0"
                >
                  Next Chapter
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <div className="w-20 h-20 bg-sola-50 dark:bg-slate-900 rounded-[2rem] flex items-center justify-center text-sola-600 mb-8">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h2 className="text-2xl font-black logo-font mb-4 text-slate-800 dark:text-white">Scripture in Transition</h2>
              <p className="max-w-md text-slate-500 text-sm leading-relaxed mb-10">
                We are currently scribing the books of {selectedBook.name} into the Sola Scriptura digital archive. 
              </p>
              <div className="px-6 py-3 bg-sola-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">Available Soon</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BibleReader;
