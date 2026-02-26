import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import '../styles/Layout.css';

const Layout = ({ children }) => {
  const { user, logout, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [perfilData, setPerfilData] = useState(null);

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
          setPerfilData(data.usuario);
        }
      } catch (err) {
        console.error('Error al obtener perfil:', err);
      }
    };

    if (token) {
      fetchPerfil();
    }
  }, [token]);

  const handleLogout = () => {
    if (window.confirm('¿Está seguro de cerrar sesión?')) {
      logout();
      navigate('/login');
    }
  };

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/estudiantes', label: 'Estudiantes' },
    { path: '/materias', label: 'Materias' },
    { path: '/matriculas', label: 'Matrículas' }
  ];

  return (
    <div className="layout-container">
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="logo-section">
            <svg className="logo-icon" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            {!sidebarCollapsed && <span className="logo-text">Admin Portal</span>}
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
              title={item.label}
            >
              <span className="nav-icon">{item.icon}</span>
              {!sidebarCollapsed && <span className="nav-label">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">

          <div className="user-profile">
            {!sidebarCollapsed && (
              <div className="user-info">
                <div className="user-avatar">
                  {perfilData?.nombre?.[0]?.toUpperCase() || user?.nombre?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="user-details">
                  <span className="user-name">
                    {perfilData ? `${perfilData.nombre} ${perfilData.apellido}` : user?.nombre}
                  </span>
                  <span className="user-role">{perfilData?.email || user?.email}</span>
                </div>
              </div>
            )}
            {sidebarCollapsed && (
              <div className="user-avatar user-avatar-collapsed">
                {perfilData?.nombre?.[0]?.toUpperCase() || user?.nombre?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
          </div>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="top-header">
          <button 
            className="toggle-sidebar"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M3 12h18M3 6h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
          
          <div style={{ flex: 1, textAlign: 'center' }}>
            {perfilData && (
              <h2 style={{ margin: 0, color: '#f8fafc', fontSize: '1.25rem', fontWeight: '500' }}>
                Bienvenido - {perfilData.nombre} {perfilData.apellido}
              </h2>
            )}
          </div>
          
          <div className="header-actions">

            <button className="btn-logout" onClick={handleLogout}>
              Cerrar Sesión
            </button>
          </div>
        </header>

        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
