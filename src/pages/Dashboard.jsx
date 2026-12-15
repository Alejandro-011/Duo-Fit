
import {
  Bell,
  ArrowUpRight,
  Footprints,
  Dumbbell,
  Bike,
  Waves,
  Activity,
  Flame,
  Plus,
} from 'lucide-react';

import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import Leaderboard from '../components/Leaderboard';

const activityIcons = {
  Gimnasio: Dumbbell,
  Correr: Footprints,
  Bicicleta: Bike,
  Caminar: Footprints,
  Natación: Waves,
  'Otros deportes': Activity,
  Pasos: Footprints,
};

export default function Dashboard({
  activities = [],
  players = [],
  streaks = [],
  myStreak,
  todaySteps = 0,
  onNavigate,
}) {
  const recentActivities = activities.slice(0, 3);

  const totalPoints = activities.reduce(
    (total, activity) => total + Number(activity.points || 0),
    0
  );

  const totalWorkouts = activities.filter(
    (activity) => activity.sport !== 'Pasos'
  ).length;

  return (
    <div className="app-layout">
      <Navbar page="Inicio" onNavigate={onNavigate} />

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">DUO FIT · TU ESPACIO</span>
            <h1>¡Vamos a por ello! <span>👋</span></h1>
            <p>Hoy es un buen día para superar tus límites.</p>
          </div>

          <button className="notification-button">
            <Bell size={20} />
          </button>
        </header>

        <section className="welcome-card">
          <div>
            <span className="eyebrow">PUNTOS REGISTRADOS</span>
            <h2>{totalPoints.toLocaleString('es-ES')} <span>PTS</span></h2>
            <p>¡Cada entrenamiento cuenta!</p>
          </div>

          <div className="welcome-trophy">🏆</div>
        </section>

        <section className="stats-grid">
          <StatCard
            title="Pasos de hoy"
            value={todaySteps.toLocaleString('es-ES')}
            subtitle="Registrados manualmente"
            type="steps"
          />

          <StatCard
            title="Puntos registrados"
            value={totalPoints.toLocaleString('es-ES')}
            subtitle="Tus puntos acumulados"
            type="points"
          />

          <StatCard
            title="Entrenamientos"
            value={totalWorkouts}
            subtitle="Actividades registradas"
            type="workouts"
          />

          <StatCard
            title="Mi racha actual"
            value={`${myStreak?.current ?? 0} días`}
            subtitle={`Récord: ${myStreak?.best ?? 0} días`}
            type="calories"
          />
        </section>

        <section className="panel" style={{ marginBottom: '24px' }}>
          <div className="section-heading">
            <div>
              <span className="eyebrow">CONSTANCIA</span>
              <h3>Rachas del dúo 🔥</h3>
            </div>
          </div>

          {streaks.map((streak) => (
            <div className="activity-item" key={streak.userId}>
              <div className="activity-icon gym">
                <Flame size={20} />
              </div>

              <div className="activity-info">
                <strong>{streak.name}</strong>
                <span>Récord personal: {streak.best} días</span>
              </div>

              <strong className="positive">
                {streak.current} días 🔥
              </strong>
            </div>
          ))}
        </section>

        <div className="content-grid">
          <Leaderboard players={players} />

          <section className="panel">
            <div className="section-heading">
              <div>
                <span className="eyebrow">TU MOVIMIENTO</span>
                <h3>Actividad reciente</h3>
              </div>

              <ArrowUpRight size={20} />
            </div>

            {recentActivities.length === 0 ? (
              <p className="empty-state">
                Todavía no has registrado actividades.
                ¡Empieza hoy!
              </p>
            ) : (
              recentActivities.map((activity) => {
                const Icon = activityIcons[activity.sport] || Flame;
                const isSteps = activity.sport === 'Pasos';

                return (
                  <div className="activity-item" key={activity.id}>
                    <div className="activity-icon gym">
                      <Icon size={20} />
                    </div>

                    <div className="activity-info">
                      <strong>{activity.sport}</strong>
                      <span>
                        {isSteps
                          ? `${Number(activity.steps || 0).toLocaleString('es-ES')} pasos`
                          : `${activity.minutes} minutos`
                        }
                        {' · '}
                        {new Date(activity.date).toLocaleDateString('es-ES')}
                      </span>
                    </div>

                    <strong className="positive">
                      +{Number(activity.points || 0).toLocaleString('es-ES')} pts
                    </strong>
                  </div>
                );
              })
            )}

            <button
              className="add-activity"
              onClick={() => onNavigate('Actividad')}
            >
              <Plus size={19} />
              Añadir actividad
            </button>
          </section>
        </div>

        <footer className="dashboard-footer">
          DUO FIT <span>·</span> COMPETE TOGETHER.
        </footer>
      </main>
    </div>
  );
}