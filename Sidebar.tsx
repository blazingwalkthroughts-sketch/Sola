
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
  onDuplicateChat: (id: string) => void;
  onShareChat: (id: string) => void;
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
  onDuplicateChat,
  onShareChat
}) => {
  const [isFolderOpen, setIsFolderOpen] = useState(true);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: ViewState; label: string; icon: React.ReactNode }[] = [
    { id: 'bible', label: 'Bible Reader', icon: <ICONS.Book /> },
    { id: 'notes', label: 'Study Notes', icon: <ICONS.Note /> },
    { id: 'bookmarks', label: 'Bookmarks', icon: <ICONS.Bookmark /> },
  ];

  const handleAction = (e: React.MouseEvent, type: 'rename' | 'duplicate' | 'share' | 'delete', chatId: string, currentTitle: string) => {
    e.stopPropagation();
    setOpenMenuId(null);
    
    switch (type) {
      case 'rename':
        const newTitle = prompt('Enter a new title for this study:', currentTitle);
        if (newTitle) onRenameChat(chatId, newTitle);
        break;
      case 'duplicate':
        onDuplicateChat(chatId);
        break;
      case 'share':
        onShareChat(chatId);
        break;
      case 'delete':
        if (confirm('Are you sure you want to delete this study?')) {
          onDeleteChat(chatId);
        }
        break;
    }
  };

  return (
    <div className={`w-72 flex-shrink-0 flex flex-col h-screen border-r transition-colors duration-300 ${isDarkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-gray-100 text-gray-900'}`}>
      <div className={`p-8 border-b flex items-center gap-4 ${isDarkMode ? 'border-slate-800' : 'border-gray-100'}`}>
        <div className="text-blue-600 dark:text-blue-400">
          <ICONS.Book />
        </div>
        <h1 className="text-xl font-bold logo-font tracking-tight text-slate-800 dark:text-white">
          Sola Scriptura
        </h1>
      </div>
      
      <div className="flex-1 flex flex-col min-h-0">
        <nav className="px-5 py-8 space-y-1">
          {/* Dashboard Tab */}
          <button
            onClick={() => onViewChange('dashboard')}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group mb-1 ${
              currentView === 'dashboard'
                ? isDarkMode ? 'bg-blue-900/40 text-blue-400 font-semibold shadow-sm' : 'bg-blue-50 text-blue-900 font-semibold'
                : isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-gray-50 text-gray-500'
            }`}
          >
            <div className={`${currentView === 'dashboard' ? 'text-blue-400' : 'text-slate-400 group-hover:text-blue-500'}`}>
              <ICONS.Home />
            </div>
            <span className="text-sm font-medium">Dashboard</span>
          </button>

          <button
            onClick={onNewChat}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group ${
              currentView === 'chat' && activeChatId === null
                ? isDarkMode ? 'bg-blue-900/40 text-blue-400 font-semibold shadow-sm' : 'bg-blue-50 text-blue-900 font-semibold'
                : isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-gray-50 text-gray-500'
            }`}
          >
            <div className={`${currentView === 'chat' && activeChatId === null ? 'text-blue-400' : 'text-slate-400 group-hover:text-blue-500'}`}>
              <ICONS.Chat />
            </div>
            <span className="text-sm font-medium">New Chat Study</span>
          </button>

          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group ${
                currentView === item.id
                  ? isDarkMode ? 'bg-blue-900/30 text-blue-400 font-semibold shadow-sm' : 'bg-blue-50 text-blue-900 font-semibold'
                  : isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-gray-50 text-gray-500'
              }`}
            >
              <div className={`${currentView === item.id ? 'text-blue-400' : 'text-slate-400 group-hover:text-blue-500'}`}>
                {item.icon}
              </div>
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="flex-1 flex flex-col min-h-0 border-t mt-4 border-gray-50 dark:border-slate-800">
          <button 
            onClick={() => setIsFolderOpen(!isFolderOpen)}
            className="w-full flex items-center justify-between px-9 py-6 group"
          >
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 group-hover:text-slate-500 transition-colors">Past Chats</h3>
            <svg 
              className={`w-3 h-3 text-slate-400 transition-transform ${isFolderOpen ? 'rotate-180' : ''}`} 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          {isFolderOpen && (
            <div className="flex-1 overflow-y-auto px-6 space-y-1.5 scrollbar-thin animate-in fade-in slide-in-from-top-2 duration-300">
              {chats.length === 0 ? (
                <div className="px-3 py-6 text-center">
                  <p className="text-[11px] italic opacity-40">No previous studies found.</p>
                </div>
              ) : (
                chats.map((chat) => (
                  <div key={chat.id} className="relative group/item">
                    <button
                      onClick={() => onSelectChat(chat.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all pr-8 truncate ${
                        activeChatId === chat.id && currentView === 'chat'
                          ? isDarkMode ? 'bg-slate-800 text-blue-400' : 'bg-blue-50/50 text-blue-700'
                          : isDarkMode ? 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <TypewriterTitle text={chat.title} />
                    </button>
                    
                    {/* Three-Dots Menu Button */}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === chat.id ? null : chat.id);
                      }}
                      className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg opacity-0 group-hover/item:opacity-60 hover:!opacity-100 transition-all ${
                        activeChatId === chat.id ? 'text-blue-400' : 'text-slate-400'
                      }`}
                    >
                      <ICONS.MoreVertical />
                    </button>

                    {/* Context Dropdown */}
                    {openMenuId === chat.id && (
                      <div 
                        ref={menuRef}
                        className={`absolute right-0 top-full mt-1 w-40 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.15)] border z-[60] overflow-hidden animate-in fade-in zoom-in-95 duration-200 ${
                          isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-100'
                        }`}
                      >
                        <button 
                          onClick={(e) => handleAction(e, 'rename', chat.id, chat.title)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-left transition-colors ${isDarkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-gray-50 text-slate-700'}`}
                        >
                          <ICONS.Pencil /> Rename
                        </button>
                        <button 
                          onClick={(e) => handleAction(e, 'duplicate', chat.id, chat.title)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-left transition-colors ${isDarkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-gray-50 text-slate-700'}`}
                        >
                          <ICONS.Duplicate /> Duplicate
                        </button>
                        <button 
                          onClick={(e) => handleAction(e, 'share', chat.id, chat.title)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-left transition-colors ${isDarkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-gray-50 text-slate-700'}`}
                        >
                          <ICONS.Share /> Share
                        </button>
                        <div className={`h-[1px] ${isDarkMode ? 'bg-slate-700' : 'bg-gray-100'}`} />
                        <button 
                          onClick={(e) => handleAction(e, 'delete', chat.id, chat.title)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-left text-red-500 transition-colors ${isDarkMode ? 'hover:bg-red-950/30' : 'hover:bg-red-50'}`}
                        >
                          <ICONS.Trash /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className={`p-5 border-t ${isDarkMode ? 'border-slate-800' : 'border-gray-100'}`}>
        <button
          onClick={() => onViewChange('settings')}
          className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all group ${
            currentView === 'settings'
              ? isDarkMode ? 'bg-blue-900/30 text-blue-400 font-semibold' : 'bg-blue-50 text-blue-900 font-semibold'
              : isDarkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-gray-50 text-gray-500'
          }`}
        >
          <div className={`${currentView === 'settings' ? 'text-blue-400' : 'text-slate-400 group-hover:text-blue-500'}`}>
            <ICONS.Settings />
          </div>
          <span className="text-sm font-medium">Settings</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
