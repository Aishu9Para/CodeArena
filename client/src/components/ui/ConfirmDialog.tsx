import Modal from './Modal';
import { AlertTriangle, Trash2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  confirmVariant?: 'danger' | 'primary';
  loading?: boolean;
}

export default function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Confirm', confirmVariant = 'danger', loading }: Props) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
        <div style={{
          width: 56, height: 56, borderRadius: 16, margin: '0 auto 16px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: confirmVariant === 'danger' ? 'rgba(239,68,68,0.12)' : 'rgba(99,102,241,0.12)',
          border: `1px solid ${confirmVariant === 'danger' ? 'rgba(239,68,68,0.25)' : 'rgba(99,102,241,0.25)'}`,
        }}>
          {confirmVariant === 'danger'
            ? <Trash2 size={24} style={{ color: '#f87171' }} />
            : <AlertTriangle size={24} style={{ color: '#a5b4fc' }} />
          }
        </div>
        <h3 style={{ color: 'var(--text)', fontWeight: 700, fontSize: '1rem', marginBottom: 8 }}>{title}</h3>
        <p style={{ color: 'var(--text3)', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: 24 }}>{message}</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose}
            className="btn-secondary"
            style={{ flex: 1, justifyContent: 'center', padding: '0.6rem 1rem' }}>
            Cancel
          </button>
          <button onClick={onConfirm} disabled={loading}
            className={confirmVariant === 'danger' ? 'btn-danger' : 'btn-primary'}
            style={{ flex: 1, justifyContent: 'center', padding: '0.6rem 1rem' }}>
            {loading ? (
              <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
            ) : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
