import { ChevronDown } from 'lucide-react';

interface Option { value: string; label: string }

interface Props {
  value: string;
  onChange: (v: string) => void;
  options: Option[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export default function Select({ value, onChange, options, placeholder, className = '', disabled }: Props) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        className="input"
        style={{ appearance: 'none', paddingRight: '2.25rem', cursor: disabled ? 'not-allowed' : 'pointer' }}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown size={14} style={{
        position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)',
        color: '#6366F1', pointerEvents: 'none',
      }} />
    </div>
  );
}
