
import { useState } from 'react';
import Navbar from '../components/Navbar';
import Leaderboard from '../components/Leaderboard';

export default function Ranking({
  onNavigate,
  players = [],
  globalPlayers = [],
}) {
  const [rankingType, setRankingType] = useState('weekly');

  const currentPlayers =
    rankingType === 'weekly' ? players : globalPlayers;

  return (
    <div className="app-layout">
      <Navbar page="Ranking" onNavigate={onNavigate} />

      <main className="main-content">
        <span className="eyebrow">COMPETICIÓN</span>
        <h1>Clasificación</h1>
        <p className="page-description">
          ¿Quién está ganando?
        </p>

        <div className="ranking-tabs">
          <button
            className={rankingType === 'weekly' ? 'active' : ''}
            onClick={() => setRankingType('weekly')}
          >
            Semanal
          </button>

          <button
            className={rankingType === 'global' ? 'active' : ''}
            onClick={() => setRankingType('global')}
          >
            Global
          </button>
        </div>

          <Leaderboard
            players={currentPlayers}
            title={rankingType === 'weekly' ? 'Ranking semanal' : 'Ranking global'}
          /></main>
    </div>
  );
}
