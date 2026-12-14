
import {
  House,
  PlusCircle,
  Trophy,
  CalendarDays,
  History,
  User,
} from 'lucide-react';

const links = [
  { name: 'Inicio', icon: House },
  { name: 'Actividad', icon: PlusCircle },
  { name: 'Ranking', icon: Trophy },
  { name: 'Calendario', icon: CalendarDays },
  { name: 'Historial', icon: History },
  { name: 'Perfil', icon: User },
];

export default function Navbar({ page, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">D</div>
        <span>DUO<span className="accent">FIT</span></span>
      </div>

      <nav>
        {links.map(({ name, icon: Icon }) => (
          <button
            key={name}
            onClick={() => onNavigate(name)}
            className={`nav-link ${page === name ? 'active' : ''}`}
          >
            <Icon size={19} />
            <span>{name}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="online-dot" />
        Competición privada
      </div>
    </aside>
  );
}
