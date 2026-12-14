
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
    const { data: membership, error: membershipError } = await supabase
      .from('duo_members')
      .select('duo_id')
      .eq('user_id', session.user.id)
      .single();

    if (membershipError || !membership) {
      console.error('Error obteniendo el grupo:', membershipError);
      return { error: membershipError || new Error('No se encontró el grupo.') };
    }

    const { data, error } = await supabase
      .from('activities')
      .insert({
        user_id: session.user.id,
        duo_id: membership.duo_id,
        sport: activity.sport,
        minutes: activity.minutes,
        description: activity.description,
        points: activity.points,
      })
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


const pages = {
  Inicio: (
    <Dashboard
      activities={myActivities}
      players={players}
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
