
import { useEffect, useState } from 'react';
import { supabase } from './services/supabase';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Activities from './pages/Activities';
import Ranking from './pages/Ranking';
import History from './pages/History';
import Profile from './pages/Profile';
import Calendar from './pages/Calendar';

import './styles/global.css';


function getStreakStats(userActivities) {
  const days = new Set(
    userActivities.map((activity) => {
      const date = new Date(activity.created_at || activity.date);

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      return `${year}-${month}-${day}`;
    })
  );

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  // Calcular racha actual
  let current = 0;
  const cursor = new Date(today);

  if (!days.has(getDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (days.has(getDateKey(cursor))) {
    current++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Calcular mejor racha histórica
  let best = 0;

  for (const day of days) {
    let streak = 1;
    const cursorDate = new Date(`${day}T12:00:00`);

    while (true) {
      cursorDate.setDate(cursorDate.getDate() + 1);

      if (!days.has(getDateKey(cursorDate))) break;

      streak++;
    }

    best = Math.max(best, streak);
  }

  return { current, best };
}

function App() {
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [page, setPage] = useState('Inicio');
  const [activities, setActivities] = useState([]);
  const [profiles, setProfiles] = useState([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (!error) setSession(data.session);
      setCheckingSession(false);
    });

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
      });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setActivities([]);
      setProfiles([]);
      return;
    }

    let active = true;

    const loadData = async () => {
      const [activitiesResult, profilesResult] = await Promise.all([
        supabase
          .from('activities')
          .select('*')
          .order('created_at', { ascending: false }),

        supabase
          .from('profiles')
          .select('id, display_name'),
      ]);

      if (!active) return;

      if (activitiesResult.error) {
        console.error('Error cargando actividades:', activitiesResult.error);
      } else {
        setActivities(activitiesResult.data || []);
      }

      if (profilesResult.error) {
        console.error('Error cargando perfiles:', profilesResult.error);
      } else {
        setProfiles(profilesResult.data || []);
      }
    };

    loadData();

    const channel = supabase
      .channel('duofit-activities')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'activities',
        },
        () => loadData()
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [session]);

  const deleteActivity = async (activityId) => {
    const { data, error } = await supabase
      .from('activities')
      .delete()
      .eq('id', activityId)
      .eq('user_id', session.user.id)
      .select('id')
      .maybeSingle();

    if (error) {
      console.error('Error eliminando actividad:', error);
      return { error };
    }

    if (!data) {
      console.error('No se eliminó ninguna actividad. Revisa los permisos RLS.');
      return { error: new Error('No se encontró la actividad o no tienes permiso para eliminarla.') };
    }

    setActivities((current) =>
      current.filter((activity) => activity.id !== activityId)
    );

    return { error: null };
  };


  const addActivity = async (activity) => {
    const userId = session.user.id;

    const { data: membership, error: membershipError } = await supabase
      .from('duo_members')
      .select('duo_id')
      .eq('user_id', userId)
      .single();

    if (membershipError || !membership) {
      console.error('Error obteniendo el grupo:', membershipError);
      return { error: membershipError || new Error('No se encontró el grupo.') };
    }

    const activityData = {
      user_id: userId,
      duo_id: membership.duo_id,
      sport: activity.sport,
      minutes: activity.minutes,
      steps: activity.steps || 0,
      description: activity.description,
      points: activity.points,
    };

    // Si son pasos, buscar el registro de hoy.
    if (activity.sport === 'Pasos') {
      const now = new Date();
      const startOfDay = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      );
      const startOfTomorrow = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1
      );

      const { data: existing, error: searchError } = await supabase
        .from('activities')
        .select('id')
        .eq('user_id', userId)
        .eq('sport', 'Pasos')
        .gte('created_at', startOfDay.toISOString())
        .lt('created_at', startOfTomorrow.toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (searchError) {
        console.error('Error buscando pasos:', searchError);
        return { error: searchError };
      }

      // Si ya existe, actualizarlo.
      if (existing) {
        const { data, error } = await supabase
          .from('activities')
          .update(activityData)
          .eq('id', existing.id)
          .eq('user_id', userId)
          .select()
          .single();

        if (error) {
          console.error('Error actualizando pasos:', error);
          return { error };
        }

        setActivities((current) => [
          { ...data, date: data.created_at },
          ...current.filter((item) => item.id !== data.id),
        ]);

        return { error: null };
      }
    }

    // Si es otra actividad, o todavía no hay pasos registrados hoy,
    // crear un registro nuevo.
    const { data, error } = await supabase
      .from('activities')
      .insert(activityData)
      .select()
      .single();

    if (error) {
      console.error('Error guardando actividad:', error);
      return { error };
    }

    setActivities((current) => [
      { ...data, date: data.created_at },
      ...current,
    ]);

    return { error: null };
  };


  if (checkingSession) {
    return <div style={{ background: '#090d0b', minHeight: '100vh' }} />;
  }

  if (!session) {
    return <Login />;
  }

  const user = session.user;

  const myActivities = activities
    .filter((activity) => activity.user_id === user.id)
    .map((activity) => ({
      ...activity,
      date: activity.created_at,
    }));
  
    const today = new Date();

  const todaySteps = myActivities
    .filter((activity) => {
      const activityDate = new Date(activity.created_at);

      return (
        activity.sport === 'Pasos' &&
        activityDate.getFullYear() === today.getFullYear() &&
        activityDate.getMonth() === today.getMonth() &&
        activityDate.getDate() === today.getDate()
      );
    })
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    )[0]?.steps || 0;

  const streaks = profiles.map((profile) => {
  const userActivities = activities.filter(
    (activity) => activity.user_id === profile.id
  );

  return {
    userId: profile.id,
    name: profile.display_name,
    ...getStreakStats(userActivities),
  };
});

const myStreak = streaks.find(
  (streak) => streak.userId === user.id
);
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(
    weekStart.getDate() - ((weekStart.getDay() + 6) % 7)
  );

  const weeklyActivities = activities.filter(
    (activity) => new Date(activity.created_at) >= weekStart
  );

  const players = profiles
    .map((profile) => {
      const points = weeklyActivities
        .filter((activity) => activity.user_id === profile.id)
        .reduce((total, activity) => total + Number(activity.points || 0), 0);

      return {
        name: profile.display_name,
        points,
        color: profile.display_name === 'Karol' ? 'pink' : 'green',
      };
    })
    .sort((a, b) => b.points - a.points)
    .map((player, index) => ({
      ...player,
      position: index + 1,
    }));

    const globalPlayers = profiles
  .map((profile) => {
    const points = activities
      .filter((activity) => activity.user_id === profile.id)
      .reduce(
        (total, activity) => total + Number(activity.points || 0),
        0
      );

    return {
      name: profile.display_name,
      points,
      color: profile.display_name === 'Karol' ? 'pink' : 'green',
    };
  })
  .sort((a, b) => b.points - a.points)
  .map((player, index) => ({
    ...player,
    position: index + 1,
  }));

const pages = {
  Inicio: (
    <Dashboard
      activities={myActivities}
      players={players}
      todaySteps={todaySteps}
      streaks={streaks}
      myStreak={myStreak}
      onNavigate={setPage}
    />
  ),

  Actividad: (
    <Activities
      onAddActivity={addActivity}
      onNavigate={setPage}
    />
  ),

  Ranking: (
    <Ranking
      players={players}
      globalPlayers={globalPlayers}
      onNavigate={setPage}
    />
  ),

  Historial: (
    <History
      activities={myActivities}
      onDeleteActivity={deleteActivity}
      onNavigate={setPage}
    />
  ),

  Perfil: <Profile onNavigate={setPage} />,

  Calendario: (
    <Calendar
      activities={myActivities}
      onNavigate={setPage}
    />
  ),
};


  return <div>{pages[page] || pages.Inicio}</div>;
}

export default App;
