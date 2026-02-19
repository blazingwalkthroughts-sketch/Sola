
import React from 'react';

interface ResourcesProps {
  isDarkMode: boolean;
}

const Resources: React.FC<ResourcesProps> = ({ isDarkMode }) => {
  return (
    <div className={`h-full flex flex-col ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'}`}>
      {/* Header */}
      <div className={`p-6 border-b flex items-center justify-between ${isDarkMode ? 'border-slate-800 bg-slate-900' : 'border-gray-100 bg-white shadow-sm'}`}>
        <div>
          <h2 className="text-xl font-black logo-font tracking-tight text-sola-600">Deep Study Tools</h2>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Lexicons, Interlinear & Original Languages</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-4 py-2 bg-sola-50 dark:bg-slate-800 rounded-xl border border-sola-100 dark:border-slate-700 text-[10px] font-black uppercase tracking-widest text-sola-600">
            Resource: Blue Letter Bible
          </div>
        </div>
      </div>

      {/* Embedded Tool */}
      <div className="flex-1 relative overflow-hidden bg-white">
        {/* We use Blue Letter Bible as it's the gold standard for free scholarly Bible study */}
        <iframe 
          src="https://www.blueletterbible.org/" 
          className="w-full h-full border-none"
          title="Bible Resource"
          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
        />
        
        {/* Friendly overlay info */}
        <div className="absolute bottom-4 left-4 right-4 md:left-auto md:w-80 p-4 rounded-2xl bg-white/90 backdrop-blur-md shadow-2xl border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <p className="text-xs font-bold text-slate-800 mb-1">💡 Pro Study Tip</p>
          <p className="text-[11px] leading-relaxed text-slate-500">
            Use this window to look up specific Greek or Hebrew words, then copy their Strong's number or meaning into the <span className="text-sola-600 font-bold">Theological Chat</span> for AI analysis.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Resources;
