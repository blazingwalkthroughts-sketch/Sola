
import React, { useState, useRef, useEffect } from 'react';
import { Message, Translation, ResponsePreference } from '../types';
import { ICONS } from '../constants';

interface ChatWindowProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  translation: Translation;
  responsePreference: ResponsePreference;
  isDarkMode: boolean;
  onAddBookmark: (verse: string) => void;
  onAddNote: (verse: string, content: string) => void;
  pendingReference?: string | null;
  onClearPendingReference?: () => void;
}

interface VerseMenu {
  verse: string;
  x: number;
  y: number;
}

interface SelectionMenu {
  text: string;
  x: number;
  y: number;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ 
  messages, 
  onSendMessage,
  isLoading,
  translation, 
  responsePreference,
  isDarkMode,
  onAddBookmark,
  onAddNote,
  pendingReference,
  onClearPendingReference
}) => {
  const [input, setInput] = useState('');
  const [menuData, setMenuData] = useState<VerseMenu | null>(null);
  const [selectionMenu, setSelectionMenu] = useState<SelectionMenu | null>(null);
  const [referencedTexts, setReferencedTexts] = useState<string[]>([]);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const selectionMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === 'user') {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length]);

  useEffect(() => {
    if (pendingReference) {
      if (!referencedTexts.includes(pendingReference)) {
        setReferencedTexts(prev => [...prev, pendingReference]);
      }
      onClearPendingReference?.();
    }
  }, [pendingReference]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuData(null);
      }
      if (selectionMenuRef.current && !selectionMenuRef.current.contains(event.target as Node)) {
        setSelectionMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMouseUp = (e: React.MouseEvent) => {
    const selection = window.getSelection();
    const selectedText = selection?.toString().trim();

    if (selectedText && selectedText.length > 0) {
      const range = selection?.getRangeAt(0);
      const rect = range?.getBoundingClientRect();
      
      if (rect) {
        setSelectionMenu({
          text: selectedText,
          x: rect.left + rect.width / 2,
          y: rect.top + window.scrollY - 10
        });
      }
    } else {
      setTimeout(() => setSelectionMenu(null), 10);
    }
  };

  const handleToolkitAction = (type: 'ask') => {
    if (!selectionMenu) return;

    if (type === 'ask') {
      if (!referencedTexts.includes(selectionMenu.text)) {
        setReferencedTexts(prev => [...prev, selectionMenu.text]);
      }
    }
    setSelectionMenu(null);
    window.getSelection()?.removeAllRanges();
  };

  const removeReferencedText = (index: number) => {
    setReferencedTexts(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = () => {
    if ((!input.trim() && referencedTexts.length === 0) || isLoading) return;

    const fullContent = referencedTexts.length > 0 
      ? `References:\n${referencedTexts.map(t => `> ${t}`).join('\n')}\n\nQuestion: ${input}`
      : input;

    onSendMessage(fullContent);
    setInput('');
    setReferencedTexts([]);
  };

  const handleVerseClick = (e: React.MouseEvent, verse: string) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuData({
      verse,
      x: e.clientX,
      y: e.clientY
    });
  };

  const renderTextWithVerses = (text: string, keyPrefix: string) => {
    const verseRegex = /([1-3]\s+)?[A-Z][a-z]+\s+\d+:\d+(-\d+)?/g;
    const elements: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = verseRegex.exec(text)) !== null) {
      elements.push(text.substring(lastIndex, match.index));
      const verse = match[0];
      elements.push(
        <span
          key={`${keyPrefix}-v-${match.index}`}
          onClick={(e) => handleVerseClick(e, verse)}
          className="text-sola-600 dark:text-sola-400 font-semibold cursor-pointer border-b border-transparent hover:border-sola-400/50 transition-all active:scale-95 inline-block"
        >
          {verse}
        </span>
      );
      lastIndex = verseRegex.lastIndex;
    }
    elements.push(text.substring(lastIndex));
    return elements;
  };

  const formatContent = (content: string) => {
    const cleanContent = content.replace(/\*/g, '');
    const parts = cleanContent.split(/(<b>.*?<\/b>|<i>.*?<\/i>)/g);
    
    return parts.map((part, i) => {
      if (part.startsWith('<b>')) {
        return (
          <strong key={i} className="font-bold text-black dark:text-white">
            {renderTextWithVerses(part.slice(3, -4), `b-${i}`)}
          </strong>
        );
      }
      if (part.startsWith('<i>')) {
        return (
          <em key={i} className="italic bible-font opacity-90 text-black dark:text-slate-100">
            {renderTextWithVerses(part.slice(3, -4), `i-${i}`)}
          </em>
        );
      }
      return (
        <span key={i} className="text-black dark:text-slate-100">
          {renderTextWithVerses(part, `p-${i}`)}
        </span>
      );
    });
  };

  return (
    <div className="flex flex-col h-full relative" onMouseUp={handleMouseUp}>
      {/* Universal Study Toolkit Menu - Redesigned to match screenshot, showing only "Ask Sola" in chat view */}
      {selectionMenu && (
        <div 
          ref={selectionMenuRef}
          className="fixed z-[100] -translate-x-1/2 -translate-y-full mb-4 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200"
          style={{ top: selectionMenu.y, left: selectionMenu.x }}
        >
          <button 
            onClick={() => handleToolkitAction('ask')}
            className="flex items-center gap-2 px-6 py-2.5 bg-sola-600 text-white rounded-full shadow-xl hover:bg-sola-700 transition-all active:scale-95 group border border-white/10"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-[11px] font-black uppercase tracking-[0.2em] whitespace-nowrap">Ask Sola</span>
          </button>
        </div>
      )}

      {/* Verse Action Context Menu */}
      {menuData && (
        <div 
          ref={menuRef}
          className={`fixed z-50 w-48 rounded-xl shadow-2xl border overflow-hidden animate-in fade-in zoom-in duration-200 ${
            isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
          }`}
          style={{ 
            top: `${Math.min(menuData.y, window.innerHeight - 120)}px`, 
            left: `${Math.min(menuData.x, window.innerWidth - 200)}px` 
          }}
        >
          <div className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest border-b ${isDarkMode ? 'bg-slate-900/50 border-slate-700 text-slate-500' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
            Study: {menuData.verse}
          </div>
          <button 
            onClick={() => {
              onAddBookmark(menuData.verse);
              setMenuData(null);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors ${
              isDarkMode ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-sola-50 text-sola-600'
            }`}
          >
            <ICONS.Bookmark />
            Bookmark Verse
          </button>
          <button 
            onClick={() => {
              onAddNote(menuData.verse, `Study note for ${menuData.verse} - `);
              setMenuData(null);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors ${
              isDarkMode ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-sola-50 text-sola-600'
            }`}
          >
            <ICONS.Note />
            Add Study Note
          </button>
        </div>
      )}

      {/* Header */}
      <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white'}`}>
        <h2 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-sola-600'}`}>Theological Chat</h2>
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-3">
              <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded border ${isDarkMode ? 'border-sola-900 bg-sola-900/20 text-sola-400' : 'border-sola-100 bg-sola-50 text-sola-600'}`}>{translation}</span>
              <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded border ${isDarkMode ? 'border-slate-700 bg-slate-800 text-slate-400' : 'border-gray-100 bg-gray-50 text-gray-500'}`}>{responsePreference}</span>
           </div>
        </div>
      </div>

      {/* Messages */}
      <div className={`flex-1 overflow-y-auto ${isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-12">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center px-4 pt-12">
              <div className="w-16 h-16 bg-sola-50 rounded-full flex items-center justify-center text-sola-600 mb-4 shadow-inner">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className={`text-2xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-sola-600'}`}>Peace be with you.</h3>
              <p className={`max-w-md ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}>
                I am Sola Scriptura, your AI Bible companion. Ask me anything about scripture, historical context, or help with your study.
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'user' ? (
                <div className={`max-w-[80%] rounded-2xl px-5 py-3 shadow-sm bg-sola-600 text-white animate-in slide-in-from-right-2 duration-300`}>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed font-medium">
                    {msg.content}
                  </div>
                </div>
              ) : (
                <div className="w-full">
                  <div className="flex gap-4 items-start">
                    <div className="flex-1">
                      <div className={`whitespace-pre-wrap text-lg leading-relaxed ${isDarkMode ? 'text-slate-100' : 'text-black'}`}>
                        {formatContent(msg.content)}
                      </div>
                      
                      {/* Grounding Sources */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-slate-800">
                          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">External Research & Sources:</p>
                          <div className="flex flex-wrap gap-2">
                            {msg.sources.map((source, idx) => (
                              <a 
                                key={idx}
                                href={source.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-bold transition-all hover:scale-105 ${
                                  isDarkMode ? 'bg-slate-900 border-slate-700 text-sola-400 hover:border-sola-500' : 'bg-gray-50 border-gray-100 text-sola-600 hover:border-sola-200'
                                }`}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                {source.title}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {isLoading && !messages[messages.length-1]?.content && (
            <div className="flex justify-start">
              <div className="flex gap-4 items-center">
                <div className="flex gap-1.5 items-center">
                  <div className="w-2 h-2 bg-sola-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-sola-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-sola-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  <span className={`text-sm italic ml-2 ${isDarkMode ? 'text-slate-500' : 'text-gray-400'}`}>Sola Scriptura is searching the Word...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </div>

      {/* Input */}
      <div className={`p-4 border-t ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white'}`}>
        <div className="max-w-3xl mx-auto flex flex-col gap-2">
          {referencedTexts.length > 0 && (
            <div className="flex flex-wrap gap-2 py-1">
              {referencedTexts.map((text, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center gap-2 bg-sola-100 dark:bg-sola-900/40 text-sola-600 dark:text-sola-300 px-3 py-1.5 rounded-xl border border-sola-200 dark:border-sola-800 text-xs animate-in zoom-in-95 duration-200"
                >
                  <span className="truncate max-w-[200px] font-medium italic">"{text}"</span>
                  <button 
                    onClick={() => removeReferencedText(idx)}
                    className="hover:bg-sola-200 dark:hover:bg-sola-800 p-0.5 rounded-full transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end gap-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={referencedTexts.length > 0 ? "Ask about these references..." : "Ask a question about the Bible..."}
              className={`flex-1 resize-none rounded-2xl p-4 max-h-32 focus:ring-2 focus:ring-sola-600 outline-none border transition-all shadow-sm ${isDarkMode ? 'bg-slate-900 border-slate-800 text-white placeholder-slate-500' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400'}`}
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={(!input.trim() && referencedTexts.length === 0) || isLoading}
              className={`p-4 rounded-2xl bg-sola-600 text-white shadow hover:bg-sola-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
