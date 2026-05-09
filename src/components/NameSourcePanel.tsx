import { useState } from 'react';
import { X, Users, Plus, Trash2, ChevronRight, FileText } from 'lucide-react';

interface NameSourcePanelProps {
  names: string[];
  onNamesChange: (names: string[]) => void;
  visible: boolean;
  onToggle: () => void;
}

export default function NameSourcePanel({ names, onNamesChange, visible, onToggle }: NameSourcePanelProps) {
  const [input, setInput] = useState('');
  const [bulkInput, setBulkInput] = useState('');
  const [showBulk, setShowBulk] = useState(false);

  const addName = () => {
    const trimmed = input.trim();
    if (trimmed && !names.includes(trimmed)) {
      onNamesChange([...names, trimmed]);
      setInput('');
    }
  };

  const removeName = (name: string) => {
    onNamesChange(names.filter(n => n !== name));
  };

  const addBulkNames = () => {
    const newNames = bulkInput
      .split(/[\n,;]+/)
      .map(n => n.trim())
      .filter(n => n && !names.includes(n));
    if (newNames.length > 0) {
      onNamesChange([...names, ...newNames]);
      setBulkInput('');
      setShowBulk(false);
    }
  };

  const clearAll = () => {
    onNamesChange([]);
  };

  return (
    <>
      {/* Toggle button when panel is hidden */}
      {!visible && (
        <button
          onClick={onToggle}
          className="fixed right-0 top-1/2 -translate-y-1/2 z-30 bg-white border border-gray-200 rounded-l-xl p-3 shadow-lg hover:bg-gray-50 transition-colors"
          aria-label="Show name source panel"
        >
          <ChevronRight size={20} className="text-[#387ff1]" />
        </button>
      )}

      {/* Panel */}
      <div
        className={`fixed right-0 top-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl z-40 flex flex-col panel-slide ${
          visible ? 'panel-visible' : 'panel-hidden'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-[#387ff1]" />
            <h2 className="font-bold text-gray-800 text-lg">Name Source</h2>
            <span className="bg-[#387ff1] text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {names.length}
            </span>
          </div>
          <button
            onClick={onToggle}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Hide panel"
          >
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Input area */}
        <div className="p-4 border-b border-gray-50 space-y-3">
          {!showBulk ? (
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addName()}
                placeholder="Enter a name..."
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#387ff1]/30 focus:border-[#387ff1] transition-all"
              />
              <button
                onClick={addName}
                className="bg-[#387ff1] text-white p-2 rounded-lg hover:bg-[#2563c7] transition-colors"
                aria-label="Add name"
              >
                <Plus size={18} />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <textarea
                value={bulkInput}
                onChange={e => setBulkInput(e.target.value)}
                placeholder="Paste names separated by new lines, commas, or semicolons..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm h-28 resize-none focus:outline-none focus:ring-2 focus:ring-[#387ff1]/30 focus:border-[#387ff1] transition-all"
              />
              <div className="flex gap-2">
                <button
                  onClick={addBulkNames}
                  className="flex-1 bg-[#387ff1] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#2563c7] transition-colors"
                >
                  Add All Names
                </button>
                <button
                  onClick={() => { setShowBulk(false); setBulkInput(''); }}
                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            {!showBulk && (
              <button
                onClick={() => setShowBulk(true)}
                className="flex items-center gap-1.5 text-sm text-[#387ff1] hover:text-[#2563c7] font-medium transition-colors"
              >
                <FileText size={14} />
                Bulk paste
              </button>
            )}
            {names.length > 0 && (
              <button
                onClick={clearAll}
                className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 font-medium ml-auto transition-colors"
              >
                <Trash2 size={14} />
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Name list */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
          {names.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Users size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No names added yet</p>
              <p className="text-xs mt-1">Add names one by one or paste in bulk</p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {names.map((name, i) => (
                <div
                  key={`${name}-${i}`}
                  className="name-tag flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs text-gray-400 font-mono w-5 shrink-0">{i + 1}</span>
                    <span className="text-sm text-gray-700 truncate">{name}</span>
                  </div>
                  <button
                    onClick={() => removeName(name)}
                    className="p-1 opacity-0 group-hover:opacity-100 hover:bg-red-50 rounded transition-all shrink-0"
                    aria-label={`Remove ${name}`}
                  >
                    <X size={14} className="text-red-400" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Backdrop on mobile */}
      {visible && (
        <div
          className="fixed inset-0 bg-black/20 z-30 md:hidden"
          onClick={onToggle}
        />
      )}
    </>
  );
}
