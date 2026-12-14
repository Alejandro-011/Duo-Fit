import { Footprints, Flame, Dumbbell, Trophy } from 'lucide-react';

const icons = {
  steps: Footprints,
  calories: Flame,
  workouts: Dumbbell,
  points: Trophy,
};

export default function StatCard({ title, value, subtitle, type }) {
  const Icon = icons[type];

  return (
    <div className="stat-card">
      <div className="stat-header">
        <span>{title}</span>
        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <h2>{value}</h2>
      <p>{subtitle}</p>
    </div>
  );
}