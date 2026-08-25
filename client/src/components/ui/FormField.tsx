import React, { useState, useId } from 'react';
import { AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';

interface FormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  success?: string;
  required?: boolean;
  className?: string;
  children?: React.ReactNode;
  // Convenience: pass these to auto-render an input
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'datetime-local' | 'textarea' | 'select';
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  placeholder?: string;
  rows?: number;
  options?: { value: string; label: string }[];
  name?: string;
  autoComplete?: string;
  disabled?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
}

export default function FormField({
  label, error, hint, success, required, className = '',
  children, type, value, onChange, placeholder, rows = 3, options, name,
  autoComplete, disabled, inputRef,
}: FormFieldProps) {
  const id = useId();
  const [showPw, setShowPw] = useState(false);
  const [focused, setFocused] = useState(false);

  const borderColor = error ? '#EF4444' : success ? '#22C55E' : focused ? '#6366F1' : '#334155';
  const boxShadow   = error ? '0 0 0 3px rgba(239,68,68,0.15)' : success ? '0 0 0 3px rgba(34,197,94,0.12)' : focused ? '0 0 0 3px rgba(99,102,241,0.18)' : undefined;

  const commonInputStyle: React.CSSProperties = {
    width: '100%', background: 'rgba(11,17,32,0.8)',
    border: `1px solid ${borderColor}`,
    borderRadius: 10, padding: '0.65rem 0.9rem',
    color: '#F8FAFC', fontSize: '0.875rem',
    outline: 'none', fontFamily: 'inherit',
    transition: 'border-color 0.18s, box-shadow 0.18s',
    boxShadow, opacity: disabled ? 0.5 : 1,
    paddingRight: type === 'password' ? '2.75rem' : undefined,
  };

  const renderInput = () => {
    if (type === 'textarea') return (
      <textarea id={id} name={name} value={value} onChange={onChange as React.ChangeEventHandler<HTMLTextAreaElement>}
        placeholder={placeholder} rows={rows} disabled={disabled}
        style={{ ...commonInputStyle, resize: 'vertical' }}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        aria-invalid={!!error} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} />
    );
    if (type === 'select') return (
      <div style={{ position: 'relative' }}>
        <select id={id} name={name} value={value} onChange={onChange as React.ChangeEventHandler<HTMLSelectElement>}
          disabled={disabled} style={{ ...commonInputStyle, appearance: 'none', paddingRight: '2.25rem', cursor: 'pointer' }}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          aria-invalid={!!error}>
          {options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <svg style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#6366F1' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>
      </div>
    );
    if (type === 'password') return (
      <div style={{ position: 'relative' }}>
        <input ref={inputRef} id={id} name={name} type={showPw ? 'text' : 'password'} value={value}
          onChange={onChange as React.ChangeEventHandler<HTMLInputElement>}
          placeholder={placeholder || '••••••••'} disabled={disabled} autoComplete={autoComplete}
          style={commonInputStyle}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} />
        <button type="button" onClick={() => setShowPw(v => !v)} tabIndex={-1}
          style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', padding: 2 }}
          aria-label={showPw ? 'Hide password' : 'Show password'}>
          {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    );
    return (
      <input ref={inputRef} id={id} name={name} type={type || 'text'} value={value}
        onChange={onChange as React.ChangeEventHandler<HTMLInputElement>}
        placeholder={placeholder} disabled={disabled} autoComplete={autoComplete}
        style={commonInputStyle}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        aria-invalid={!!error} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} />
    );
  };

  return (
    <div className={className} style={{ marginBottom: 20 }}>
      <label htmlFor={id} style={{
        display: 'block', fontSize: '0.8125rem', fontWeight: 600,
        color: error ? '#fca5a5' : focused ? '#a5b4fc' : '#CBD5E1',
        marginBottom: 6, transition: 'color 0.18s',
      }}>
        {label}
        {required && <span style={{ color: '#EF4444', marginLeft: 3 }} aria-hidden="true">*</span>}
      </label>

      {children ?? renderInput()}

      {/* Error */}
      {error && (
        <p id={`${id}-error`} role="alert" style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#f87171', fontSize: '0.75rem', marginTop: 5 }}>
          <AlertCircle size={12} aria-hidden="true" /> {error}
        </p>
      )}
      {/* Success */}
      {success && !error && (
        <p style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#4ade80', fontSize: '0.75rem', marginTop: 5 }}>
          <CheckCircle size={12} aria-hidden="true" /> {success}
        </p>
      )}
      {/* Hint */}
      {hint && !error && !success && (
        <p id={`${id}-hint`} style={{ color: '#475569', fontSize: '0.75rem', marginTop: 5 }}>{hint}</p>
      )}
    </div>
  );
}
