
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import NotesBookmarks from './components/NotesBookmarks';
import BibleReader from './components/BibleReader';
import Resources from './components/Resources';
import Settings from './components/Settings';
import NamingModal from './components/NamingModal';
import Dashboard from './components/Dashboard';
import { Message, Note, Bookmark, Translation, ViewState, ResponsePreference, Chat, GroundingSource } from './types';
import { getGeminiStream, getSystemPrompt, generateChatTitle } from './services/gemini';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [translation, setTranslation] = useState<Translation>('WEB');
  const [responsePreference, setResponsePreference] = useState<ResponsePreference>('Guided');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isNamingModalOpen, setIsNamingModalOpen] = useState(false);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const [pendingReference, setPendingReference] = useState<string | null>(null);

  useEffect(() => {
    const savedChats = localStorage.getItem('sola_chats');
    const savedNotes = localStorage.getItem('sola_notes');
    const savedBookmarks = localStorage.getItem('sola_bookmarks');
    const savedTrans = localStorage.getItem('sola_translation');
    const savedPref = localStorage.getItem('sola_preference');
    const savedDarkMode = localStorage.getItem('sola_darkmode');

    if (savedChats) setChats(JSON.parse(savedChats));
    if (savedNotes) setNotes(JSON.parse(savedNotes));
    if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));
    if (savedTrans) setTranslation(savedTrans as Translation);
    if (savedPref) setResponsePreference(savedPref as ResponsePreference);
    if (savedDarkMode) setIsDarkMode(savedDarkMode === 'true');

    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (!hash) {
        setCurrentView('dashboard');
        return;
      }

      if (hash.startsWith('chat/')) {
        const id = hash.split('/')[1];
        setCurrentView('chat');
        setActiveChatId(id);
      } else {
        setCurrentView(hash as ViewState);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    if (currentView === 'chat' && activeChatId) {
      window.location.hash = `chat/${activeChatId}`;
    } else {
      window.location.hash = currentView;
    }
  }, [currentView, activeChatId]);

  useEffect(() => {
    localStorage.setItem('sola_chats', JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem('sola_notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('sola_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('sola_translation', translation);
  }, [translation]);

  useEffect(() => {
    localStorage.setItem('sola_preference', responsePreference);
  }, [responsePreference]);

  useEffect(() => {
    localStorage.setItem('sola_darkmode', isDarkMode.toString());
  }, [isDarkMode]);

  const addNote = (verse: string, content: string) => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: `Study on ${verse}`,
      verse,
      content,
      createdAt: Date.now()
    };
    setNotes(prev => [newNote, ...prev]);
  };

  const addBookmark = (verse: string) => {
    if (bookmarks.find(b => b.verse === verse)) return;
    const newBookmark: Bookmark = {
      id: Date.now().toString(),
      verse,
      translation,
      createdAt: Date.now()
    };
    setBookmarks(prev => [newBookmark, ...prev]);
  };

  const handleAskSola = (text: string, verse?: string) => {
    const referenceText = verse ? `${verse}: "${text}"` : `"${text}"`;
    setPendingReference(referenceText);
    setCurrentView('chat');
  };

  const deleteNote = (id: string) => setNotes(prev => prev.filter(n => n.id !== id));
  const deleteBookmark = (id: string) => setBookmarks(prev => prev.filter(b => b.id !== id));
  
  const deleteChat = (id: string) => {
    setChats(prev => prev.filter(c => c.id !== id));
    if (activeChatId === id) {
      setActiveChatId(null);
      setCurrentView('dashboard');
    }
  };

  const renameChat = (id: string, newTitle: string) => {
    setChats(prev => prev.map(c => c.id === id ? { ...c, title: newTitle } : c));
  };

  const pinChat = (id: string) => {
    setChats(prev => prev.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c));
  };

  const handleSelectApiKey = async () => {
    try {
      // @ts-ignore
      await window.aistudio.openSelectKey();
      setIsQuotaExceeded(false);
    } catch (err) {
      console.error("Failed to open key selector", err);
    }
  };

  const handleCreateChat = (title: string) => {
    const chatId = Date.now().toString();
    const newChat: Chat = {
      id: chatId,
      title: title.trim() || "Untitled Study",
      messages: [],
      createdAt: Date.now()
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(chatId);
    setCurrentView('chat');
    setIsNamingModalOpen(false);
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    setIsLoading(true);
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now()
    };

    let chatId = activeChatId;

    if (!chatId) {
      chatId = Date.now().toString();
      const newChat: Chat = {
        id: chatId,
        title: "New Scripture Study",
        messages: [userMsg],
        createdAt: Date.now()
      };
      setChats(prev => [newChat, ...prev]);
      setActiveChatId(chatId);
    } else {
      setChats(prev => prev.map(c => 
        c.id === chatId ? { ...c, messages: [...c.messages, userMsg] } : c
      ));
    }

    const activeChatNow = chats.find(c => c.id === chatId);
    const history = activeChatNow ? [...activeChatNow.messages, userMsg] : [userMsg];

    const modelMsgId = (Date.now() + 1).toString();
    const modelPlaceholder: Message = { id: modelMsgId, role: 'model', content: '', timestamp: Date.now() };
    
    setChats(prev => prev.map(c => 
      c.id === chatId ? { ...c, messages: [...c.messages, modelPlaceholder] } : c
    ));

    try {
      let fullResponse = "";
      await getGeminiStream(
        history,
        translation,
        responsePreference,
        getSystemPrompt(responsePreference),
        (chunk) => {
          fullResponse += chunk;
          setChats(prev => prev.map(c => {
            if (c.id === chatId) {
              return {
                ...c,
                messages: c.messages.map(m => m.id === modelMsgId ? { ...m, content: fullResponse } : m)
              };
            }
            return c;
          }));
        },
        (sources) => {
          setChats(prev => prev.map(c => {
            if (c.id === chatId) {
              return {
                ...c,
                messages: c.messages.map(m => m.id === modelMsgId ? { ...m, sources } : m)
              };
            }
            return c;
          }));
        }
      );
    } catch (error: any) {
      console.error(error);
      if (error.message === 'QUOTA_EXHAUSTED') {
        setIsQuotaExceeded(true);
        setChats(prev => prev.map(c => {
          if (c.id === chatId) {
            return {
              ...c,
              messages: c.messages.map(m => m.id === modelMsgId ? { ...m, content: "<b>Notice:</b> Daily community quota exceeded. Connect your own API key in Settings to continue." } : m)
            };
          }
          return c;
        }));
      } else {
        setChats(prev => prev.map(c => {
          if (c.id === chatId) {
            return {
              ...c,
              messages: c.messages.map(m => m.id === modelMsgId ? { ...m, content: "The connection to the sacred records was interrupted. Please try again." } : m)
            };
          }
          return c;
        }));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const activeChat = chats.find(c => c.id === activeChatId) || null;
  const activeMessages = activeChat ? activeChat.messages : [];

  const handleNewChat = () => {
    setIsNamingModalOpen(true);
  };

  const handleSelectChat = (id: string) => {
    setActiveChatId(id);
    setCurrentView('chat');
  };

  // Sort chats: pinned first, then by creation date
  const sortedChats = [...chats].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return b.createdAt - a.createdAt;
  });

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <Dashboard 
            isDarkMode={isDarkMode} 
            onNewStudy={handleNewChat} 
            onOpenBible={() => setCurrentView('bible')}
            stats={{
              notes: notes.length,
              bookmarks: bookmarks.length,
              studies: chats.length
            }}
          />
        );
      case 'chat':
        return (
          <ChatWindow 
            messages={activeMessages} 
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            translation={translation}
            responsePreference={responsePreference}
            isDarkMode={isDarkMode}
            onAddBookmark={addBookmark}
            onAddNote={addNote}
            pendingReference={pendingReference}
            onClearPendingReference={() => setPendingReference(null)}
          />
        );
      case 'notes':
        return (
          <NotesBookmarks 
            notes={notes} 
            bookmarks={bookmarks} 
            isDarkMode={isDarkMode} 
            onDeleteNote={deleteNote} 
            onDeleteBookmark={deleteBookmark} 
            view="notes" 
          />
        );
      case 'bookmarks':
        return (
          <NotesBookmarks 
            notes={notes} 
            bookmarks={bookmarks} 
            isDarkMode={isDarkMode} 
            onDeleteNote={deleteNote} 
            onDeleteBookmark={deleteBookmark} 
            view="bookmarks" 
          />
        );
      case 'bible':
        return (
          <BibleReader 
            isDarkMode={isDarkMode} 
            translation={translation} 
            onAddBookmark={addBookmark}
            onAddNote={addNote}
            onAskSola={handleAskSola}
          />
        );
      case 'resources':
        return <Resources isDarkMode={isDarkMode} />;
      case 'settings':
        return (
          <Settings 
            isDarkMode={isDarkMode} 
            toggleDarkMode={() => setIsDarkMode(!isDarkMode)} 
            translation={translation} 
            setTranslation={setTranslation} 
            responsePreference={responsePreference} 
            setResponsePreference={setResponsePreference} 
            onSelectApiKey={handleSelectApiKey}
          />
        );
      default:
        return <Dashboard 
          isDarkMode={isDarkMode} 
          onNewStudy={handleNewChat} 
          onOpenBible={() => setCurrentView('bible')}
          stats={{
            notes: notes.length,
            bookmarks: bookmarks.length,
            studies: chats.length
          }}
        />;
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden ${isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        isDarkMode={isDarkMode} 
        chats={sortedChats} 
        activeChatId={activeChatId} 
        onSelectChat={handleSelectChat} 
        onNewChat={handleNewChat}
        onDeleteChat={deleteChat}
        onRenameChat={renameChat}
        onPinChat={pinChat}
      />
      <main className="flex-1 h-full overflow-hidden">
        {renderContent()}
      </main>
      
      {isNamingModalOpen && (
        <NamingModal 
          isOpen={isNamingModalOpen} 
          onClose={() => setIsNamingModalOpen(false)} 
          onConfirm={handleCreateChat} 
          isDarkMode={isDarkMode} 
        />
      )}
    </div>
  );
};

export default App;
