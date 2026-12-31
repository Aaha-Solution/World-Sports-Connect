import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

export default function SearchablePlayerSelect({
  players = [],
  value,
  onChange,
  placeholder = 'Select a player...',
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const selectedPlayer = players.find((p) => p.id === value) || null;
  const q = query.trim().toLowerCase();

  const filtered = players.filter((p) => {
    if (!q) return true;
    return (
      p.surnameFirstNameDobKey?.toLowerCase().includes(q) ||
      p.idNo?.toLowerCase().includes(q) ||
      p.surname?.toLowerCase().includes(q) ||
      p.firstName?.toLowerCase().includes(q) ||
      p.emailAddress?.toLowerCase().includes(q) ||
      p.countryOfBirth?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          setOpen((prev) => !prev);
          setQuery('');
        }}
        className={`w-full px-3 py-2 text-sm border border-slate-200 rounded-xl flex items-center justify-between gap-2 text-left focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46] ${
          disabled
            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
            : 'bg-white text-slate-800 cursor-pointer font-medium'
        }`}
      >
        <span className={`truncate ${selectedPlayer ? '' : 'text-slate-400 font-normal'}`}>
          {selectedPlayer
            ? `${selectedPlayer.surnameFirstNameDobKey} (${selectedPlayer.idNo})`
            : placeholder}
        </span>
        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
          <div className="p-2 border-b border-slate-100 bg-slate-50/70">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, ID no..."
                className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46]"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-slate-50">
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
                className="w-full px-3 py-2 text-left text-xs text-slate-500 hover:bg-slate-50 cursor-pointer"
              >
                Clear selection
              </button>
            )}

            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">
                No matching players found.
              </div>
            ) : (
              filtered.map((p) => {
                const isSelected = p.id === value;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onChange(p.id);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 text-[#0B6B46]'
                        : 'hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {p.surnameFirstNameDobKey}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 truncate">
                        {p.idNo}
                      </div>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#0B6B46] shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
