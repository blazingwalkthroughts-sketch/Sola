
import React, { useState, useEffect, useRef } from 'react';

interface NamingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (title: string) => void;
  isDarkMode: boolean;
}

const STUDY_QUOTES = [
  { text: "Commit your work to the Lord, and your plans will be established.", ref: "Proverbs 16:3" },
  { text: "Study to show thyself approved unto God, a workman that needeth not to be ashamed.", ref: "2 Timothy 2:15" },
  { text: "Lead me in your truth and teach me, for you are the God of my salvation.", ref: "Psalm 25:5" },
  { text: "Open my eyes, that I may behold wondrous things out of your law.", ref: "Psalm 119:18" },
  { text: "For the Lord gives wisdom; from his mouth come knowledge and understanding.", ref: "Proverbs 2:6" },
  { text: "Let the word of Christ dwell in you richly, teaching and admonishing one another in all wisdom.", ref: "Colossians 3:16" },
  { text: "Your word is a lamp to my feet and a light to my path.", ref: "Psalm 119:105" }
];

const STUDY_EXAMPLES = [
  "The Nature of Grace",
  "Life of King David",
  "Understanding the Trinity",
  "Parables in Luke",
  "Biblical Wisdom for Work",
  "The Fruit of the Spirit",
  "Miracles of the Exodus",
  "The Sermon on the Mount",
  "Paul's Letter to the Romans",
  "Faith vs Works",
  "The Character of God"
];

const NamingModal: React.FC<NamingModalProps> = ({ isOpen, onClose, onConfirm, isDarkMode }) => {
  const [title, setTitle] = useState('');
  const [quote, setQuote] = useState(STUDY_QUOTES[0]);
  const [placeholder, setPlaceholder] = useState(STUDY_EXAMPLES[0]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      
      // Randomly select a new quote every time the modal opens
      const randomQuoteIndex = Math.floor(Math.random() * STUDY_QUOTES.length);
      setQuote(STUDY_QUOTES[randomQuoteIndex]);

      // Randomly select a new placeholder every time the modal opens
      const randomExampleIndex = Math.floor(Math.random() * STUDY_EXAMPLES.length);
      setPlaceholder(`e.g. ${STUDY_EXAMPLES[randomExampleIndex]}`);
      
      // Focus the input field automatically
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onConfirm(title);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      {/* Modal Card */}
      <div className={`relative w-full max-w-md p-8 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] border transform animate-in zoom-in-95 slide-in-from-bottom-8 duration-300 ${
        isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-gray-100 text-slate-900'
      }`}>
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-sola-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-sola-600/20 mx-auto mb-6 transform -rotate-3 hover:rotate-0 transition-transform duration-300">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <h2 className="text-3xl font-black logo-font mb-3 tracking-tight">New Bible Study</h2>
          <div className="px-4">
            <p className={`text-sm opacity-70 bible-font italic leading-relaxed mb-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              "{quote.text}"
            </p>
            <p className="text-[10px] font-black uppercase tracking-widest text-sola-600">
              {quote.ref}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <label className="block text-[10px] font-black uppercase tracking-[0.25em] text-sola-600 mb-3 ml-1">
              Study Topic or Title
            </label>
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={placeholder}
              className={`w-full px-6 py-5 rounded-2xl border-2 outline-none transition-all font-bold text-lg shadow-inner ${
                isDarkMode 
                  ? 'bg-slate-950 border-slate-800 focus:border-sola-600 text-white placeholder-slate-700' 
                  : 'bg-gray-50 border-gray-100 focus:border-sola-300 focus:bg-white text-slate-900 placeholder-gray-300'
              }`}
            />
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-4 rounded-2xl font-bold text-sm transition-all ${
                isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-gray-50 text-gray-500'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-[1.5] px-8 py-4 rounded-2xl bg-sola-600 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-sola-600/20 hover:bg-sola-700 hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
            >
              Begin Study
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NamingModal;
