import React from 'react';

export const renderReasoning = (text: string | undefined | null) => {
  if (!text) return null;

  const formatBold = (str: string) => {
    const boldRegex = /\*\*(.*?)\*\*/g;
    const elements = [];
    let lastIndex = 0;
    let match;
    while ((match = boldRegex.exec(str)) !== null) {
      if (match.index > lastIndex) {
        elements.push(str.substring(lastIndex, match.index));
      }
      elements.push(<span className="font-bold text-slate-900 dark:text-white" key={match.index}>{match[1]}</span>);
      lastIndex = boldRegex.lastIndex;
    }
    if (lastIndex < str.length) {
      elements.push(str.substring(lastIndex));
    }
    return elements.length > 0 ? elements : str;
  };

  const listPattern = /\s*-\s*\*\*/;
  if (!listPattern.test(text)) {
    return <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{formatBold(text)}</p>;
  }

  const parts = text.split(/(?=\s*-\s*\*\*)/);
  const intro = parts[0].trim();
  const listItems = parts.slice(1).map(p => p.replace(/^\s*-\s*/, '').trim());

  return (
    <div className="flex flex-col gap-4">
      {intro && <p className="text-slate-700 dark:text-slate-300 leading-relaxed px-1 bg-white/50 dark:bg-slate-900/30 p-3 rounded-lg border border-slate-100 dark:border-slate-700/50 italic text-sm md:text-base shadow-sm">{formatBold(intro)}</p>}
      {listItems.length > 0 && (
        <ul className="flex flex-col gap-3">
          {listItems.map((item, idx) => (
            <li key={idx} className="flex gap-3 items-start bg-white dark:bg-slate-800/80 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50 shadow-sm transition-all hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800">
              <span className="material-symbols-outlined text-blue-500 mt-0.5 text-[22px] shrink-0 bg-blue-50 dark:bg-blue-900/30 rounded-full p-1 shadow-sm">inventory_2</span>
              <div className="flex-1 text-slate-700 dark:text-slate-300 leading-relaxed text-sm md:text-base">
                {formatBold(item)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
