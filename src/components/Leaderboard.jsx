
import { Trophy } from 'lucide-react';

export default function Leaderboard({
  players = [],
  title = 'Ranking semanal',
}) {  return (
    <section className="panel leaderboard">
      <div className="section-heading">
        <div>
          <span className="eyebrow">COMPETICIÓN</span>
            <h3>{title}</h3></div>
        <Trophy size={22} />
      </div>

      {players.map((player) => (
        <div className="player" key={player.name}>
          <div className={`avatar ${player.color}`}>
            {player.name[0]}
          </div>

          <div className="player-info">
            <strong>{player.name}</strong>
            <span>Posición #{player.position}</span>
          </div>

          <strong className="player-points">
            {player.points.toLocaleString('es-ES')} pts
          </strong>
        </div>
      ))}
    </section>
  );
}
