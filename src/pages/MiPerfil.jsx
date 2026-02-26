import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { useEffect, useState } from 'react';
import '../styles/Modulos.css';

const MiPerfil = () => {
  const { user, token } = useAuth();
  const [perfilData, setPerfilData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPerfil = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL;
        const response = await fetch(`${API_URL}/auth/perfil`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const data = await response.json();

        if (response.ok) {
          setPerfilData(data);
        } else {
          setError(data.msg || 'Error al cargar el perfil');
        }
      } catch (err) {
        console.error('Error al obtener perfil:', err);
        setError('Error de conexión con el servidor');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchPerfil();
    }
  }, [token]);

  if (loading) {
    return (
      <Layout>
        <div className="modulo-container">
          <h1>Mi Perfil</h1>
          <p className="no-data">Cargando...</p>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="modulo-container">
          <h1>Mi Perfil</h1>
          <p className="no-data" style={{ color: '#ef4444' }}>{error}</p>
        </div>
      </Layout>
    );
  }

  const usuario = perfilData?.usuario || {};
  const fechaCreacion = usuario.createdAt ? new Date(usuario.createdAt).toLocaleDateString('es-ES') : 'N/A';

  return (
    <Layout>
      <div className="modulo-container">
        <h1>{perfilData?.mensaje || `Bienvenido - ${usuario.nombre} ${usuario.apellido}`}</h1>
        <h2>Mi Perfil</h2>

        <div className="formulario-card">
          <h3>Información Personal</h3>
          <div className="perfil-info">
            <div className="info-row">
              <label>Nombre:</label>
              <p>{usuario.nombre}</p>
            </div>
            <div className="info-row">
              <label>Apellido:</label>
              <p>{usuario.apellido}</p>
            </div>
            <div className="info-row">
              <label>Email:</label>
              <p>{usuario.email}</p>
            </div>
            <div className="info-row">
              <label>ID de Usuario:</label>
              <p>{usuario._id}</p>
            </div>
            <div className="info-row">
              <label>Fecha de Registro:</label>
              <p>{fechaCreacion}</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default MiPerfil;
