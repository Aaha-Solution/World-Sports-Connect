import { useRef } from 'react';
import { Calendar } from 'lucide-react';
import { formatDisplayDate } from '../utils/dateFormat';

export default function FormattedDateInput({
  value,
  onChange,
  className = '',
  placeholder = 'Day-DD-MM-YY',
  disabled = false,
}) {
  const inputRef = useRef(null);

  const openPicker = () => {
    if (disabled || !inputRef.current) return;
    if (typeof inputRef.current.showPicker === 'function') {
      try {
        inputRef.current.showPicker();
      } catch {
        inputRef.current.focus();
      }
    } else {
      inputRef.current.focus();
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={openPicker}
        className={`w-full px-3 py-2 text-sm border border-slate-200 rounded-xl flex items-center justify-between gap-2 text-left focus:outline-none focus:ring-2 focus:ring-[#0B6B46]/25 focus:border-[#0B6B46] ${
          disabled
            ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
            : `cursor-pointer ${className || 'bg-white'}`
        }`}
      >
        <span className={value ? `${disabled ? 'text-slate-500' : 'text-slate-800'} whitespace-nowrap` : 'text-slate-400'}>
          {value ? formatDisplayDate(value) : placeholder}
        </span>
        <Calendar className={`w-4 h-4 shrink-0 ${disabled ? 'text-slate-400' : 'text-slate-500'}`} />
      </button>

      <input
        ref={inputRef}
        type="date"
        disabled={disabled}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
      />
    </div>
  );
}
