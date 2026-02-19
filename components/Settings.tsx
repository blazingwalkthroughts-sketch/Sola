
import React from 'react';
import { Translation, ResponsePreference } from '../types';
import { TRANSLATIONS } from '../constants';

interface SettingsProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  translation: Translation;
  setTranslation: (t: Translation) => void;
  responsePreference: ResponsePreference;
  setResponsePreference: (p: ResponsePreference) => void;
  onSelectApiKey: () => void;
}

const Settings: React.FC<SettingsProps> = ({
  isDarkMode,
  toggleDarkMode,
  translation,
  setTranslation,
  responsePreference,
  setResponsePreference,
  onSelectApiKey
}) => {
  return (
    <div className={`h-full overflow-y-auto p-6 ${isDarkMode ? 'bg-slate-900 text-white' : 'bg-white text-gray-900'}`}>
      <div className="max-w-2xl mx-auto py-10 pb-24">
        <h2 className={`text-3xl font-bold mb-10 ${isDarkMode ? 'text-white' : 'text-sola-600'}`}>Preferences</h2>

        <div className="space-y-12">
          {/* API Key Section */}
          <section>
            <h3 className="text-sm font-bold uppercase tracking-widest text-sola-600 dark:text-sola-400 mb-4">API Connection</h3>
            <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
              <div className="mb-6">
                <p className="font-bold text-lg">Use Personal API Key</p>
                <p className="text-sm text-gray-500 mb-2">If you experience quota limits, you can connect your own Google Gemini API key to ensure uninterrupted study.</p>
              </div>
              <button
                onClick={onSelectApiKey}
                className="px-6 py-3 rounded-xl bg-sola-600 text-white font-bold text-xs uppercase tracking-widest shadow-lg shadow-sola-600/20 hover:bg-sola-700 transition-all active:scale-95"
              >
                Connect API Key
              </button>
            </div>
          </section>

          {/* Billing & Cost Guide Section */}
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <h3 className="text-sm font-bold uppercase tracking-widest text-sola-600 dark:text-sola-400 mb-4">Billing & Cost Guide</h3>
            <div className={`p-8 rounded-[2rem] border overflow-hidden relative ${isDarkMode ? 'bg-slate-900 border-slate-700 shadow-xl shadow-black/20' : 'bg-blue-50/30 border-blue-100 shadow-sm'}`}>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-white">Pay-As-You-Go Rates</h4>
                    <p className="text-xs text-slate-500">Estimates for Gemini 1.5 Flash</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-blue-100'}`}>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Input (Reading)</p>
                    <p className="text-xl font-black text-sola-600">$0.075</p>
                    <p className="text-[10px] text-slate-500">Per 1 Million Tokens</p>
                  </div>
                  <div className={`p-4 rounded-2xl border ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-blue-100'}`}>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Output (Answering)</p>
                    <p className="text-xl font-black text-sola-600">$0.30</p>
                    <p className="text-[10px] text-slate-500">Per 1 Million Tokens</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-sola-600 mt-1.5 shrink-0" />
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      <b>No Monthly Fee:</b> You only pay for what you use. If you don't use the app for a month, your bill is exactly <b>$0.00</b>.
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-1.5 h-1.5 rounded-full bg-sola-600 mt-1.5 shrink-0" />
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      <b>Automatic Billing:</b> Google usually bills your credit card once a month like a utility bill.
                    </p>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <a 
                    href="https://ai.google.dev/gemini-api/docs/billing" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-bold text-sola-600 hover:text-sola-700 group"
                  >
                    View Official Pricing Documentation
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Theme Section */}
          <section>
            <h3 className="text-sm font-bold uppercase tracking-widest text-sola-600 dark:text-sola-400 mb-4">Appearance</h3>
            <div className={`p-6 rounded-2xl border flex items-center justify-between ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
              <div>
                <p className="font-bold text-lg">Dark Mode</p>
                <p className="text-sm text-gray-500">Adjust the interface for lower light environments.</p>
              </div>
              <button
                onClick={toggleDarkMode}
                className={`w-14 h-8 rounded-full p-1 transition-colors ${isDarkMode ? 'bg-sola-600' : 'bg-gray-300'}`}
              >
                <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform ${isDarkMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
              </button>
            </div>
          </section>

          {/* Translation Section */}
          <section>
            <h3 className="text-sm font-bold uppercase tracking-widest text-sola-600 dark:text-sola-400 mb-4">Biblical Context</h3>
            <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
              <p className="font-bold text-lg mb-4">Preferred Translation</p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {TRANSLATIONS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTranslation(t as Translation)}
                    className={`px-3 py-2 rounded-xl border font-bold text-sm transition-all ${
                      translation === t
                        ? 'bg-sola-600 border-sola-600 text-white shadow-lg'
                        : isDarkMode ? 'bg-slate-900 border-slate-700 text-slate-400' : 'bg-white border-gray-200 text-gray-600 hover:border-sola-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Response Preference Section */}
          <section>
            <h3 className="text-sm font-bold uppercase tracking-widest text-sola-600 dark:text-sola-400 mb-4">Study Depth</h3>
            <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-gray-50 border-gray-100'}`}>
              <p className="font-bold text-lg mb-1">Response Style</p>
              <p className="text-sm text-gray-500 mb-6">Choose how detailed you want Sola Scriptura to be.</p>
              
              <div className="space-y-3">
                {[
                  { id: 'Simple', title: 'Simple Insights', desc: 'Quick, clear, and easy-to-understand plain language.' },
                  { id: 'Guided', title: 'Guided Study', desc: 'Moderately detailed with historical context and background.' },
                  { id: 'Deep', title: 'Deep Theological Analysis', desc: 'Fully scholarly analysis, original languages, and cross-references.' }
                ].map((pref) => (
                  <button
                    key={pref.id}
                    onClick={() => setResponsePreference(pref.id as ResponsePreference)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      responsePreference === pref.id
                        ? 'bg-sola-50 border-sola-400 dark:bg-sola-900/20 dark:border-sola-700 shadow-sm'
                        : isDarkMode ? 'bg-slate-900 border-slate-700 hover:bg-slate-800' : 'bg-white border-gray-200 hover:border-sola-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${responsePreference === pref.id ? 'border-sola-600' : 'border-gray-300'}`}>
                        {responsePreference === pref.id && <div className="w-2.5 h-2.5 bg-sola-600 rounded-full"></div>}
                      </div>
                      <div>
                        <p className={`font-bold ${responsePreference === pref.id ? 'text-sola-600 dark:text-sola-400' : 'text-gray-700 dark:text-slate-300'}`}>{pref.title}</p>
                        <p className="text-xs text-gray-500">{pref.desc}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Settings;
