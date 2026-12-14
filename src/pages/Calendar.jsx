
import { useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import Navbar from '../components/Navbar';

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril',
  'Mayo', 'Junio', 'Julio', 'Agosto',
  'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function Calendar({ activities = [], onNavigate }) {
  const [year, setYear] = useState(2026);
  const [selectedDate, setSelectedDate] = useState(
    new Date(2026, 11, 14)
  );

  const activitiesByDate = {};

  activities.forEach((activity) => {
    const date = new Date(activity.date || activity.created_at);
    const key = dateKey(date);

    if (!activitiesByDate[key]) {
      activitiesByDate[key] = [];
    }

    activitiesByDate[key].push(activity);
  });

  const selectedActivities =
    activitiesByDate[dateKey(selectedDate)] || [];

  const selectedPoints = selectedActivities.reduce(
    (total, activity) => total + Number(activity.points || 0),
    0
  );

  const changeYear = (direction) => {
    const nextYear = year + direction;

    if (nextYear === 2026 || nextYear === 2027) {
      setYear(nextYear);
      setSelectedDate(new Date(nextYear, 0, 1));
    }
  };

  return (
    <div className="app-layout">
      <Navbar page="Calendario" onNavigate={onNavigate} />

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">TU PROGRESO</span>
            <h1>Calendario</h1>
            <p>Todos tus entrenamientos, día a día.</p>
          </div>
          <CalendarDays size={28} />
        </header>

        <section className="panel" style={{ marginBottom: 24 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
          }}>
            <button
              onClick={() => changeYear(-1)}
              disabled={year === 2026}
              aria-label="Año anterior"
            >
              <ChevronLeft />
            </button>

            <h2 style={{ margin: 0 }}>{year}</h2>

            <button
              onClick={() => changeYear(1)}
              disabled={year === 2027}
              aria-label="Año siguiente"
            >
              <ChevronRight />
            </button>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 20,
          }}>
            {MONTHS.map((month, monthIndex) => {
              const firstDay = new Date(year, monthIndex, 1);
              const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
              const offset = (firstDay.getDay() + 6) % 7;

              return (
                <div
                  key={month}
                  style={{
                    background: '#111814',
                    border: '1px solid #26352b',
                    borderRadius: 14,
                    padding: 14,
                  }}
                >
                  <h3 style={{ marginTop: 0, marginBottom: 14 }}>
                    {month}
                  </h3>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, 1fr)',
                    gap: 4,
                    textAlign: 'center',
                  }}>
                    {WEEKDAYS.map((day) => (
                      <span
                        key={day}
                        style={{
                          color: '#91a096',
                          fontSize: 12,
                          padding: 5,
                        }}
                      >
                        {day}
                      </span>
                    ))}

                    {Array.from({ length: offset }).map((_, index) => (
                      <span key={`empty-${index}`} />
                    ))}

                    {Array.from({ length: daysInMonth }).map((_, index) => {
                      const day = index + 1;
                      const date = new Date(year, monthIndex, day);
                      const key = dateKey(date);
                      const dayActivities = activitiesByDate[key] || [];
                      const isSelected = key === dateKey(selectedDate);
                      const dayPoints = dayActivities.reduce(
                        (total, activity) =>
                          total + Number(activity.points || 0),
                        0
                      );

                      return (
                        <button
                          key={day}
                          onClick={() => setSelectedDate(date)}
                          title={
                            dayActivities.length
                              ? `${dayActivities.length} actividades · ${dayPoints} puntos`
                              : 'Sin actividad'
                          }
                          style={{
                            minWidth: 0,
                            aspectRatio: '1',
                            border: isSelected
                              ? '2px solid #b5f36b'
                              : '1px solid transparent',
                            borderRadius: 8,
                            background: dayActivities.length
                              ? '#263b29'
                              : isSelected
                                ? '#b5f36b'
                                : 'transparent',
                            color: isSelected ? '#101710' : '#fff',
                            cursor: 'pointer',
                            fontWeight: isSelected ? 800 : 500,
                            position: 'relative',
                          }}
                        >
                          {day}
                          {dayActivities.length > 0 && (
                            <span style={{
                              position: 'absolute',
                              bottom: 2,
                              left: '50%',
                              transform: 'translateX(-50%)',
                              width: 4,
                              height: 4,
                              borderRadius: '50%',
                              background: isSelected ? '#101710' : '#b5f36b',
                            }} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <span className="eyebrow">DETALLE DEL DÍA</span>
          <h2>
            {selectedDate.toLocaleDateString('es-ES', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </h2>

          <div style={{
            display: 'flex',
            gap: 24,
            margin: '20px 0',
            flexWrap: 'wrap',
          }}>
            <div>
              <span className="eyebrow">ACTIVIDADES</span>
              <h3>{selectedActivities.length}</h3>
            </div>
            <div>
              <span className="eyebrow">PUNTOS</span>
              <h3>{selectedPoints.toLocaleString('es-ES')} pts</h3>
            </div>
          </div>

          {selectedActivities.length === 0 ? (
            <p className="empty-state">
              No hay entrenamientos registrados este día.
            </p>
          ) : (
            selectedActivities.map((activity) => (
              <div
                key={activity.id}
                className="activity-item"
              >
                <div className="activity-info">
                  <strong>{activity.sport}</strong>
                  <span>
                    {activity.sport === 'Pasos'
                      ? `${Number(activity.steps || 0).toLocaleString('es-ES')} pasos`
                      : `${activity.minutes} minutos`
                    }
                  </span>                </div>
                <strong className="positive">
                  +{Number(activity.points || 0)} pts
                </strong>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}
