import { useState } from 'react';
import { Dumbbell, Bike, Footprints, Waves, Activity, Check } from 'lucide-react';
import Navbar from '../components/Navbar';

const sports = [
  { name: 'Gimnasio', points: 2, icon: Dumbbell },
  { name: 'Correr', points: 2, icon: Footprints },
  { name: 'Bicicleta', points: 1.5, icon: Bike },
  { name: 'Caminar', points: 1, icon: Footprints },
  { name: 'Natación', points: 2, icon: Waves },
  { name: 'Otros deportes', points: 1.5, icon: Activity },
];

export default function Activities({ onAddActivity, onNavigate }) {  const [sport, setSport] = useState('Gimnasio');
  const [minutes, setMinutes] = useState('');
  const [description, setDescription] = useState('');

  const selectedSport = sports.find((item) => item.name === sport);
  const points = Number(minutes) * selectedSport.points;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!minutes || Number(minutes) <= 0) return;

    onAddActivity({
      sport,
      minutes: Number(minutes),
      description,
      points,
    });
  };

  return (
    <div className="app-layout">
      <Navbar page="Actividad" onNavigate={onNavigate} />

      <main className="main-content">
        <span className="eyebrow">REGISTRO DE ACTIVIDAD</span>
        <h1>Añadir entrenamiento</h1>
        <p className="page-description">
          Registra tu actividad y suma puntos para la competición.
        </p>

        <form className="panel activity-form" onSubmit={handleSubmit}>
          <h3>¿Qué actividad has realizado?</h3>

          <div className="sports-grid">
            {sports.map(({ name, icon: Icon }) => (
              <button
                type="button"
                key={name}
                className={`sport-option ${sport === name ? 'selected' : ''}`}
                onClick={() => setSport(name)}
              >
                <Icon size={25} />
                <span>{name}</span>
              </button>
            ))}
          </div>

          <label htmlFor="minutes">Duración en minutos</label>
          <input
            id="minutes"
            type="number"
            min="1"
            max="1440"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            placeholder="Ej. 60"
            required
          />

          <label htmlFor="description">Descripción (opcional)</label>
          <input
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej. Entrenamiento de pecho"
            maxLength={100}
          />

          <div className="points-preview">
            <span>Puntos que conseguirás</span>
            <strong>+{Number.isFinite(points) ? points : 0} pts</strong>
          </div>

          <button className="submit-activity" type="submit">
            <Check size={19} />
            Guardar entrenamiento
          </button>
        </form>
      </main>
    </div>
  );
}