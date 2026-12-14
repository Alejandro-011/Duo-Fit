import Navbar from '../components/Navbar';
import Leaderboard from '../components/Leaderboard';

export default function Ranking({ onNavigate, players = [] }) {  return (
    <div className="app-layout">
      <Navbar page="Ranking" onNavigate={onNavigate} />
      <main className="main-content">
        <span className="eyebrow">COMPETICIÓN</span>
        <h1>Clasificación</h1>
        <p className="page-description">¿Quién está ganando?</p>
        <Leaderboard players={players} />      
        </main>
    </div>
  );
}