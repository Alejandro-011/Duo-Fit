import { useState } from 'react';
import { Dumbbell, Lock, Mail } from 'lucide-react';
import { signIn } from '../services/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await signIn(email.trim(), password);

    if (error) {
      setError('Correo o contraseña incorrectos.');
    }

    setLoading(false);
  };

  return (
    <main style={{
      minHeight: '100vh',
      background: '#090d0b',
      display: 'grid',
      placeItems: 'center',
      padding: '24px',
      color: '#fff',
      fontFamily: 'Arial, sans-serif',
    }}>
      <form onSubmit={handleSubmit} style={{
        width: '100%',
        maxWidth: '390px',
        background: '#111814',
        border: '1px solid #26352b',
        borderRadius: '20px',
        padding: '32px',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: '#b5f36b',
          fontSize: '24px',
          fontWeight: '900',
          marginBottom: '35px',
        }}>
          <Dumbbell size={28} />
          DUO FIT
        </div>

        <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>
          Bienvenido
        </h1>

        <p style={{ color: '#91a096', marginBottom: '28px' }}>
          Entra y continúa la competición.
        </p>

        <label style={{ display: 'block', marginBottom: '8px' }}>
          Correo electrónico
        </label>

        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <Mail size={18} style={{
            position: 'absolute',
            left: '13px',
            top: '14px',
            color: '#91a096',
          }} />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Tu correo electrónico"
            style={inputStyle}
          />
        </div>

        <label style={{ display: 'block', marginBottom: '8px' }}>
          Contraseña
        </label>

        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <Lock size={18} style={{
            position: 'absolute',
            left: '13px',
            top: '14px',
            color: '#91a096',
          }} />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tu contraseña"
            style={inputStyle}
          />
        </div>

        {error && (
          <p style={{ color: '#ff7777', fontSize: '14px' }}>
            {error}
          </p>
        )}

        <button type="submit" disabled={loading} style={{
          width: '100%',
          padding: '15px',
          border: 'none',
          borderRadius: '10px',
          background: '#b5f36b',
          color: '#101710',
          fontWeight: '800',
          fontSize: '15px',
          cursor: 'pointer',
        }}>
          {loading ? 'Entrando...' : 'Iniciar sesión'}
        </button>

        <p style={{
          color: '#718078',
          textAlign: 'center',
          fontSize: '12px',
          marginTop: '24px',
        }}>
          COMPETE TOGETHER.
        </p>
      </form>
    </main>
  );
}

const inputStyle = {
  boxSizing: 'border-box',
  width: '100%',
  padding: '14px 14px 14px 42px',
  borderRadius: '9px',
  border: '1px solid #35443a',
  background: '#0b100d',
  color: '#fff',
  outline: 'none',
};
