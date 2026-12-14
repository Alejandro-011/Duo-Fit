import { UserRound, Settings, Trophy } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function Profile({ onNavigate }) {
  return (
    <div className="app-layout">
      <Navbar page="Perfil" onNavigate={onNavigate} />
      <main className="main-content">
        <span className="eyebrow">TU CUENTA</span>
        <h1>Mi perfil</h1>

        <section className="panel profile-card">
          <div className="profile-avatar">A</div>
          <h2>Alejandro</h2>
          <p>Miembro de DUO FIT</p>

          <div className="profile-detail">
            <UserRound size={20} />
            Cuenta personal
          </div>
          <div className="profile-detail">
            <Trophy size={20} />
            Competición privada
          </div>
          <div className="profile-detail">
            <Settings size={20} />
            Configuración próximamente
          </div>
        </section>
      </main>
    </div>
  );
}