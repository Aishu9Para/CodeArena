import { LeaderboardEntry } from '../../types';
import { getRankSuffix } from '../../utils/helpers';

interface Props {
  entries: LeaderboardEntry[];
  highlightUserId?: string;
}

export default function LeaderboardTable({ entries, highlightUserId }: Props) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th style={{ width: 64 }}>Rank</th>
            <th>Participant</th>
            <th style={{ width: 80, textAlign: 'center' }}>Solved</th>
            <th style={{ width: 80, textAlign: 'center' }}>Score</th>
            <th style={{ width: 80, textAlign: 'center' }}>Penalty</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => {
            const isHighlighted = e.userId === highlightUserId;
            return (
              <tr key={e.userId}
                className={isHighlighted ? '!bg-[rgba(99,102,241,0.1)] border-l-2 border-[#6366F1]' : ''}
                style={isHighlighted ? { boxShadow: 'inset 3px 0 0 #6366F1' } : {}}
              >
                <td>
                  <span className={`font-bold text-base ${e.rank <= 3 ? 'text-[#F59E0B]' : 'text-[#94A3B8]'}`}>
                    {getRankSuffix(e.rank)}
                  </span>
                </td>
                <td>
                  <div className="flex items-center gap-3">
                    {e.avatarUrl ? (
                      <img src={e.avatarUrl} alt={e.name} className="w-8 h-8 rounded-lg object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white"
                        style={{ background: `linear-gradient(135deg, hsl(${(e.name.charCodeAt(0) * 7) % 360}, 70%, 50%), hsl(${(e.name.charCodeAt(0) * 13) % 360}, 70%, 40%))` }}>
                        {e.name[0].toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className={`font-semibold text-sm ${isHighlighted ? 'text-[#a5b4fc]' : 'text-white'}`}>{e.name}</p>
                      {e.college && <p className="text-[#475569] text-xs">{e.college}</p>}
                    </div>
                  </div>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span className="font-mono font-semibold text-[#22C55E]">{e.solved}</span>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span className="font-mono font-bold text-[#a5b4fc]">{e.score}</span>
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span className="font-mono text-[#EF4444] text-sm">{e.penalty}</span>
                </td>
              </tr>
            );
          })}
          {entries.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center py-12 text-[#475569]">
                No participants yet. Be the first!
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
