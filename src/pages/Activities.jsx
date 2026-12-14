
import { useState } from 'react';
import {
  Dumbbell,
  Bike,
  Footprints,
  Waves,
  Activity,
  Check,
} from 'lucide-react';
import Navbar from '../components/Navbar';

const sports = [
  { name: 'Gimnasio', points: 0.15, icon: Dumbbell },
  { name: 'Correr', points: 0.20, icon: Footprints },
  { name: 'Bicicleta', points: 0.15, icon: Bike },
  { name: 'Caminar', points: 0.10, icon: Footprints },
  { name: 'Natación', points: 0.20, icon: Waves },
  { name: 'Otros deportes', points: 0.15, icon: Activity },
  { name: 'Pasos', points: 0, icon: Footprints },
];

export default function Activities({ onAddActivity, onNavigate }) {
  const [sport, setSport] = useState('Gimnasio');
  const [minutes, setMinutes] = useState('');
  const [steps, setSteps] = useState('');
  const [description, setDescription] = useState('');

  const isSteps = sport === 'Pasos';
  const selectedSport = sports.find((item) => item.name === sport);

  const points = isSteps
    ? Math.min(5, Math.floor(Number(steps) / 2000))
    : Number(minutes) * selectedSport.points;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isSteps && (!steps || Number(steps) <= 0)) return;
    if (!isSteps && (!minutes || Number(minutes) <= 0)) return;

    onAddActivity({
      sport,
      minutes: isSteps ? 0 : Number(minutes),
      steps: isSteps ? Number(steps) : 0,
      description,
      points,
    });
  };

  return (
    <div className="app-layout">
      <Navbar page="Actividad" onNavigate={onNavigate} />

      <main className="main-content">
        <span className="eyebrow">REGISTRO DE ACTIVIDAD</span>
        <h1>Añadir actividad</h1>
        <p className="page-description">
          Registra tus entrenamientos y pasos diarios.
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

          {isSteps ? (
            <>
              <label htmlFor="steps">Número de pasos</label>
              <input
                id="steps"
                type="number"
                min="1"
                max="100000"
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                placeholder="Ej. 8450"
                required
              />
            </>
          ) : (
            <>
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
            </>
          )}

          <label htmlFor="description">Descripción (opcional)</label>
          <input
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={isSteps ? 'Ej. Pasos del día' : 'Ej. Entrenamiento de pecho'}
            maxLength={100}
          />

          <div className="points-preview">
            <span>Puntos que conseguirás</span>
            <strong>
              +{Number.isFinite(points)
                ? points.toLocaleString('es-ES', { maximumFractionDigits: 2 })
                : 0} pts
            </strong>
          </div>

          <button className="submit-activity" type="submit">
            <Check size={19} />
            Guardar actividad
          </button>
        </form>
      </main>
    </div>
  );
}