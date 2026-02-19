
import React, { useState, useEffect, useRef } from 'react';
import { ViewState, Chat } from '../types';
import { ICONS } from '../constants';

interface SidebarProps {
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
  isDarkMode: boolean;
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
  onRenameChat: (id: string, newTitle: string) => void;
  onPinChat: (id: string) => void;
}

const TypewriterTitle: React.FC<{ text: string }> = ({ text }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [index, setIndex] = useState(0);
  const timerRef = useRef<number | null>(null);
  const prevTextRef = useRef(text);

  useEffect(() => {
    if (prevTextRef.current !== text) {
      setDisplayedText("");
      setIndex(0);
      prevTextRef.current = text;
    }
  }, [text]);

  useEffect(() => {
    if (index < text.length) {
      timerRef.current = window.setTimeout(() => {
        setDisplayedText((prev) => prev + text.charAt(index));
        setIndex((prev) => prev + 1);
      }, 30);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [index, text]);

  return <span>{displayedText}</span>;
};

const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  onViewChange, 
  isDarkMode, 
  chats, 
  activeChatId, 
  onSelectChat, 
  onNewChat,
  onDeleteChat,
  onRenameChat,
  onPinChat
}) => {
  const [isFolderOpen, setIsFolderOpen] = useState(true);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: ViewState; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'DASHBOARD', icon: <ICONS.Home /> },
    { id: 'bible', label: 'BIBLE READER', icon: <ICONS.Book /> },
    { id: 'resources', label: 'BIBLE TOOLS', icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
      </svg>
    ) },
    { id: 'notes', label: 'STUDY NOTES', icon: <ICONS.Note /> },
    { id: 'bookmarks', label: 'BOOKMARKS', icon: <ICONS.Bookmark /> },
  ];

  const handleMenuAction = (e: React.MouseEvent, id: string, action: 'pin' | 'rename' | 'delete', currentTitle?: string) => {
    e.stopPropagation();
    setMenuOpenId(null);
    switch (action) {
      case 'pin':
        onPinChat(id);
        break;
      case 'rename':
        const newTitle = prompt('Enter a new title for this study:', currentTitle);
        if (newTitle && newTitle.trim()) onRenameChat(id, newTitle.trim());
        break;
      case 'delete':
        if (confirm('Are you sure you want to delete this study?')) onDeleteChat(id);
        break;
    }
  };

  return (
    <div className={`w-72 flex-shrink-0 flex flex-col h-screen border-r transition-all duration-300 ${isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-blue-50 text-gray-900'}`}>
      <div className={`p-8 flex items-center gap-4`}>
        <div className="w-12 h-12 rounded-full bg-sola-600 text-white flex items-center justify-center shadow-lg shadow-sola-600/30">
          <ICONS.Book />
        </div>
        <h1 className="text-xl font-black logo-font tracking-tight text-slate-800 dark:text-white leading-[1.1]">
          Sola<br/><span className="text-sola-600">Scriptura</span>
        </h1>
      </div>
      
      <div className="flex-1 flex flex-col min-h-0">
        <nav className="px-5 py-4 space-y-1">
          {navItems.map((item, index) => {
            const isActive = currentView === item.id;
            const element = (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group ${
                  isActive
                    ? 'bg-sola-600 text-white shadow-xl shadow-sola-600/20'
                    : isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-blue-50/30 text-slate-500'
                }`}
              >
                <div className={`${isActive ? 'text-white' : 'text-slate-400 group-hover:text-sola-600'} transition-colors`}>
                  {item.icon}
                </div>
                <span className={`text-[11px] font-black uppercase tracking-[0.2em] ${isActive ? 'text-white' : ''}`}>{item.label}</span>
              </button>
            );

            // If it's the dashboard, also render the "New Study" button right after it
            if (item.id === 'dashboard') {
              return (
                <React.Fragment key={item.id}>
                  {element}
                  <div className="py-2">
                    <button 
                      onClick={onNewChat}
                      className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl border-2 transition-all active:scale-95 group ${
                        isDarkMode 
                          ? 'border-slate-800 hover:bg-slate-800 text-slate-400' 
                          : 'border-sola-600/20 hover:bg-sola-50/50 text-sola-600'
                      }`}
                    >
                        <div className="text-sola-600 group-hover:scale-110 transition-transform">
                          <ICONS.Chat />
                        </div>
                        <span className="text-[11px] font-black uppercase tracking-[0.2em]">New Study</span>
                    </button>
                  </div>
                </React.Fragment>
              );
            }

            return element;
          })}
        </nav>

        <div className="flex-1 flex flex-col min-h-0 mt-4 border-t border-gray-50 dark:border-slate-800">
          <button 
            onClick={() => setIsFolderOpen(!isFolderOpen)}
            className="w-full flex items-center justify-between px-9 py-6 group"
          >
            <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-sola-600 transition-colors">Past Studies</h3>
            <svg 
              className={`w-3 h-3 text-slate-400 transition-transform duration-300 ${isFolderOpen ? 'rotate-180' : ''}`} 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {isFolderOpen && (
            <div className="flex-1 overflow-y-auto px-4 space-y-2 scrollbar-hide animate-in fade-in slide-in-from-top-2 duration-500 pb-10">
              {chats.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] opacity-30 italic">No previous studies found.</p>
                </div>
              ) : (
                chats.map((chat) => {
                  const isActive = activeChatId === chat.id && currentView === 'chat';
                  return (
                    <div key={chat.id} className="relative group/item px-2">
                      <button
                        onClick={() => onSelectChat(chat.id)}
                        className={`w-full text-left px-5 py-3.5 rounded-2xl text-[13px] font-bold transition-all pr-12 truncate flex items-center gap-2 ${
                          isActive
                            ? 'bg-sola-600 text-white shadow-xl shadow-sola-600/20'
                            : isDarkMode ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-200' : 'text-slate-500 hover:bg-sola-50 hover:text-sola-600'
                        }`}
                      >
                        {chat.pinned && <div className="shrink-0 text-white animate-in zoom-in-50"><ICONS.Pin /></div>}
                        <TypewriterTitle text={chat.title} />
                      </button>
                      
                      {/* Three-Dots Menu Toggle */}
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuOpenId(menuOpenId === chat.id ? null : chat.id);
                        }}
                        className={`absolute right-5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg transition-all ${
                          menuOpenId === chat.id ? 'opacity-100 bg-sola-700/50' : 'opacity-0 group-hover/item:opacity-40 hover:!opacity-100'
                        } ${
                          isActive ? 'text-white/70 hover:text-white hover:bg-white/10' : 'text-slate-400 hover:text-sola-600 hover:bg-sola-50'
                        }`}
                      >
                        <ICONS.MoreVertical />
                      </button>

                      {/* Context Menu Dropdown */}
                      {menuOpenId === chat.id && (
                        <div 
                          ref={menuRef}
                          className={`absolute right-4 top-full mt-1 w-36 rounded-xl shadow-2xl border z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${
                            isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'
                          }`}
                        >
                          <button 
                            onClick={(e) => handleMenuAction(e, chat.id, 'pin')}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-widest transition-colors ${isDarkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-gray-50 text-slate-700'}`}
                          >
                            <ICONS.Pin /> {chat.pinned ? 'Unpin' : 'Pin'}
                          </button>
                          <button 
                            onClick={(e) => handleMenuAction(e, chat.id, 'rename', chat.title)}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-widest transition-colors ${isDarkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-gray-50 text-slate-700'}`}
                          >
                            <ICONS.Pencil /> Rename
                          </button>
                          <button 
                            onClick={(e) => handleMenuAction(e, chat.id, 'delete')}
                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-widest text-red-500 transition-colors ${isDarkMode ? 'hover:bg-red-950/20' : 'hover:bg-red-50'}`}
                          >
                            <ICONS.Trash /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      <div className={`p-6 border-t ${isDarkMode ? 'border-slate-800' : 'border-blue-50'}`}>
        <button
          onClick={() => onViewChange('settings')}
          className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group ${
            currentView === 'settings'
              ? 'bg-sola-600 text-white shadow-xl shadow-sola-600/20'
              : isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-sola-50/30 text-slate-500'
          }`}
        >
          <div className={`${currentView === 'settings' ? 'text-white' : 'text-slate-400 group-hover:text-sola-600'}`}>
            <ICONS.Settings />
          </div>
          <span className={`text-[11px] font-black uppercase tracking-[0.2em] ${currentView === 'settings' ? 'text-white' : ''}`}>Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
