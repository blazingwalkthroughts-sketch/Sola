
import React, { useMemo } from 'react';
import { ICONS } from '../constants';

interface DashboardProps {
  isDarkMode: boolean;
  onNewStudy: () => void;
  onOpenBible: () => void;
  stats: {
    notes: number;
    bookmarks: number;
    studies: number;
  };
}

const BIBLE_VERSES = [
  { verse: "For I know the plans I have for you, declares the Lord, plans for welfare and not for evil, to give you a future and a hope.", ref: "Jeremiah 29:11" },
  { verse: "Trust in the Lord with all your heart, and do not lean on your own understanding.", ref: "Proverbs 3:5" },
  { verse: "But they who wait for the Lord shall renew their strength; they shall mount up with wings like eagles; they shall run and not be weary; they shall walk and not faint.", ref: "Isaiah 40:31" },
  { verse: "The Lord is my shepherd; I shall not want.", ref: "Psalm 23:1" },
  { verse: "I can do all things through him who strengthens me.", ref: "Philippians 4:13" },
  { verse: "And we know that for those who love God all things work together for good, for those who are called according to his purpose.", ref: "Romans 8:28" },
  { verse: "The grass withers, the flower fades, but the word of our God will stand forever.", ref: "Isaiah 40:8" },
  { verse: "Be strong and courageous. Do not be frightened, and do not be dismayed, for the Lord your God is with you wherever you go.", ref: "Joshua 1:9" },
  { verse: "Your word is a lamp to my feet and a light to my path.", ref: "Psalm 119:105" },
  { verse: "Let everything that has breath praise the Lord! Praise the Lord!", ref: "Psalm 150:6" }
];

const Dashboard: React.FC<DashboardProps> = ({ isDarkMode, onNewStudy, onOpenBible, stats }) => {
  const verseOfTheDay = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const day = Math.floor(diff / oneDay);
    return BIBLE_VERSES[day % BIBLE_VERSES.length];
  }, []);

  return (
    <div className={`h-full overflow-y-auto scrollbar-hide ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-[#F9FBFF] text-slate-900'}`}>
      <div className="max-w-6xl mx-auto px-8 py-16">
        
        {/* Hero Section */}
        <div className="text-center mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
          <h1 className="text-5xl font-bold logo-font mb-4 tracking-tight">Welcome to Sola Scriptura</h1>
          <p className={`text-xl bible-font italic opacity-60 max-w-2xl mx-auto ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
            "Thy word is a lamp unto my feet, and a light unto my path."
          </p>
        </div>

        {/* Verse of the Day Section */}
        <div className="mb-16 group">
          <div className={`relative p-12 md:p-16 rounded-[3rem] border shadow-2xl overflow-hidden transition-all duration-500 hover:shadow-sola-600/10 ${
            isDarkMode 
              ? 'bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 border-slate-800' 
              : 'bg-white border-sola-100/50'
          }`}>
            {/* Decorative Elements */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-sola-600/5 rounded-full blur-3xl group-hover:bg-sola-600/10 transition-colors" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-sola-700/5 rounded-full blur-3xl group-hover:bg-sola-700/10 transition-colors" />
            
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="mb-8 flex items-center gap-3">
                <div className="h-[1px] w-8 bg-sola-600/30" />
                <span className="text-[11px] font-black uppercase tracking-[0.4em] text-sola-600">Divine Inspiration</span>
                <div className="h-[1px] w-8 bg-sola-600/30" />
              </div>
              
              <p className={`text-3xl md:text-4xl font-medium bible-font leading-relaxed mb-10 max-w-4xl italic ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>
                "{verseOfTheDay.verse}"
              </p>
              
              <div className="flex flex-col items-center">
                <p className="font-bold text-xl tracking-wide text-sola-600 dark:text-sola-400 mb-1">
                  {verseOfTheDay.ref}
                </p>
                <div className="h-1 w-12 bg-sola-600/20 rounded-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Stats and Quick Access Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Stats Bar */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className={`p-8 rounded-[2.5rem] border shadow-sm flex flex-col justify-between h-full ${
              isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'
            }`}>
              <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 mb-10">Study Statistics</h3>
              
              <div className="space-y-8 mb-8">
                <div className="flex items-center justify-between group/stat">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-sola-600/10 text-sola-600 flex items-center justify-center group-hover/stat:scale-110 transition-transform">
                      <ICONS.Chat />
                    </div>
                    <span className="font-bold text-sm">Studies Started</span>
                  </div>
                  <span className="text-2xl font-black text-sola-600">{stats.studies}</span>
                </div>

                <div className="flex items-center justify-between group/stat">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover/stat:scale-110 transition-transform">
                      <ICONS.Note />
                    </div>
                    <span className="font-bold text-sm">Sacred Notes</span>
                  </div>
                  <span className="text-2xl font-black text-amber-600">{stats.notes}</span>
                </div>

                <div className="flex items-center justify-between group/stat">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center group-hover/stat:scale-110 transition-transform">
                      <ICONS.Bookmark />
                    </div>
                    <span className="font-bold text-sm">Verses Saved</span>
                  </div>
                  <span className="text-2xl font-black text-emerald-600">{stats.bookmarks}</span>
                </div>
              </div>

              <button 
                onClick={onNewStudy}
                className="w-full py-5 rounded-2xl bg-sola-600 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-sola-600/20 hover:bg-sola-700 hover:-translate-y-1 transition-all active:scale-95"
              >
                Continue Journey
              </button>
            </div>
          </div>

          {/* Action Cards */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <button 
              onClick={onNewStudy}
              className={`relative flex flex-col items-start p-10 rounded-[2.5rem] border group overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2 ${
                isDarkMode ? 'bg-slate-900 border-slate-800 hover:bg-slate-800' : 'bg-white border-gray-100 hover:border-sola-200'
              }`}
            >
              <div className="w-16 h-16 rounded-3xl bg-sola-600 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform mb-8">
                <ICONS.Chat />
              </div>
              <div className="relative z-10">
                <h4 className="text-2xl font-black mb-3">Begin Study</h4>
                <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Deep dive into scriptures with Sola Scriptura. Ask about context, original languages, and theology.
                </p>
              </div>
              <div className="absolute bottom-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <ICONS.Chat />
              </div>
            </button>

            <button 
              onClick={onOpenBible}
              className={`relative flex flex-col items-start p-10 rounded-[2.5rem] border group overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2 ${
                isDarkMode ? 'bg-slate-900 border-slate-800 hover:bg-slate-800' : 'bg-white border-gray-100 hover:border-sola-200'
              }`}
            >
              <div className="w-16 h-16 rounded-3xl bg-sola-700 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform mb-8">
                <ICONS.Book />
              </div>
              <div className="relative z-10">
                <h4 className="text-2xl font-black mb-3">Open Bible</h4>
                <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Access the holy scriptures directly. Browse books and chapters from the Old and New Testaments.
                </p>
              </div>
              <div className="absolute bottom-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <ICONS.Book />
              </div>
            </button>
          </div>

        </div>

        {/* Footer Text */}
        <div className="mt-20 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] opacity-20">Sola Scriptura v2.0 • Proclaiming the Word</p>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;