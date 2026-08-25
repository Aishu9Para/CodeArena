interface Props {
  src?: string | null;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  online?: boolean;
  shape?: 'circle' | 'square';
  className?: string;
}

const dims = { xs: 24, sm: 32, md: 40, lg: 56, xl: 88 };
const fonts = { xs: 10, sm: 12, md: 14, lg: 18, xl: 28 };

function colorFromName(name: string) {
  const hues = [240, 270, 200, 280, 220, 195, 260];
  const idx = (name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % hues.length;
  const h = hues[idx];
  return `linear-gradient(135deg, hsl(${h},80%,55%), hsl(${h + 30},80%,45%))`;
}

export default function Avatar({ src, name, size = 'md', online, shape = 'square', className = '' }: Props) {
  const dim = dims[size];
  const font = fonts[size];
  const radius = shape === 'circle' ? '50%' : `${Math.round(dim * 0.25)}px`;
  const dotSize = Math.max(8, Math.round(dim * 0.2));

  return (
    <div className={`relative inline-flex flex-shrink-0 ${className}`} style={{ width: dim, height: dim }}>
      {src ? (
        <img src={src} alt={name}
          style={{ width: dim, height: dim, borderRadius: radius, objectFit: 'cover', display: 'block' }} />
      ) : (
        <div style={{
          width: dim, height: dim, borderRadius: radius,
          background: colorFromName(name),
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 700, fontSize: font, flexShrink: 0,
          letterSpacing: '-0.02em',
        }}>
          {name.charAt(0).toUpperCase()}
        </div>
      )}
      {online && (
        <span style={{
          position: 'absolute', bottom: 1, right: 1,
          width: dotSize, height: dotSize,
          background: '#22C55E',
          border: '2px solid #0B1120',
          borderRadius: '50%',
          boxShadow: '0 0 6px rgba(34,197,94,0.6)',
        }} />
      )}
    </div>
  );
}
