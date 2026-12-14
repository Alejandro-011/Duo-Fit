
import {
  CalendarDays,
  Dumbbell,
  Bike,
  Footprints,
  Waves,
  Activity,
  Trash2,
} from 'lucide-react';

import Navbar from '../components/Navbar';

const activityIcons = {
  Gimnasio: Dumbbell,
  Correr: Footprints,
  Bicicleta: Bike,
  Caminar: Footprints,
  Natación: Waves,
  'Otros deportes': Activity,
  Pasos: Footprints,
};

export default function History({
  activities = [],
  onDeleteActivity,
  onNavigate,
}) {
  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `¿Quieres eliminar este entrenamiento de ${item.sport}? Esta acción no se puede deshacer.`
    );

    if (!confirmed) return;

    const result = await onDeleteActivity(item.id);

    if (result?.error) {
      alert('No se ha podido eliminar el entrenamiento.');
    }
  };

  return (
    <div className="app-layout">
      <Navbar page="Historial" onNavigate={onNavigate} />

      <main className="main-content">
        <span className="eyebrow">TU EVOLUCIÓN</span>
        <h1>Historial</h1>
        <p className="page-description">
          Todos tus entrenamientos registrados.
        </p>

        <section className="panel">
          <div className="section-heading">
            <h3>Actividades registradas ({activities.length})</h3>
            <CalendarDays />
          </div>

          {activities.length === 0 ? (
            <p className="empty-state">
              Todavía no tienes entrenamientos registrados.
              ¡Empieza hoy!
            </p>
          ) : (
            activities.map((item) => {
              const Icon = activityIcons[item.sport] || Activity;

              return (
                <div className="activity-item" key={item.id}>
                  <div className="activity-icon gym">
                    <Icon size={20} />
                  </div>

                  <div className="activity-info">
                    <strong>{item.sport}</strong>
                    <span>
                      {item.sport === 'Pasos'
                        ? `${Number(item.steps || 0).toLocaleString('es-ES')} pasos`
                        : `${item.minutes} minutos`
                      }
                      {' · '}
                      {new Date(item.date).toLocaleDateString('es-ES')}
                    </span>

                    {item.description && (
                      <span>{item.description}</span>
                    )}
                  </div>

                  <strong className="positive">
                    +{Number(item.points).toLocaleString('es-ES')} pts
                  </strong>

                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    title="Eliminar entrenamiento"
                    aria-label={`Eliminar ${item.sport}`}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#ff7777',
                      cursor: 'pointer',
                      padding: 8,
                      marginLeft: 8,
                    }}
                  >
                    <Trash2 size={19} />
                  </button>
                </div>
              );
            })
          )}
        </section>
      </main>
    </div>
  );
}
