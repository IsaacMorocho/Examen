import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const { data } = useData();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalEstudiantes: 0,
    totalMaterias: 0,
    totalMatriculas: 0,
    matriculasActivas: 0
  });

  useEffect(() => {
    const estudiantes = data.estudiantes || [];
    const materias = data.materias || [];
    const matriculas = data.matriculas || [];
    
    setStats({
      totalEstudiantes: estudiantes.length,
      totalMaterias: materias.length,
      totalMatriculas: matriculas.length,
      matriculasActivas: matriculas.filter(m => m.estado === 'Activa').length
    });
  }, [data]);

  const statsCards = [
    {
      title: 'TOTAL ESTUDIANTES',
      value: stats.totalEstudiantes,
      change: '+5.2%',
      icon: '👥',
      color: '#3b82f6'
    },
    {
      title: 'MATRÍCULAS ACTIVAS',
      value: stats.matriculasActivas,
      change: '+12.4%',
      icon: '📝',
      color: '#8b5cf6'
    },
    {
      title: 'MATERIAS DISPONIBLES',
      value: stats.totalMaterias,
      change: '+8.1%',
      icon: '📚',
      color: '#10b981'
    }
  ];

  const quickActions = [
    {
      title: 'Estudiantes',
      description: 'Gestionar estudiantes',
      route: '/estudiantes',
      color: '#3b82f6'
    },
    {
      title: 'Materias',
      description: 'Gestionar materias',
      route: '/materias',
      color: '#8b5cf6'
    },
    {
      title: 'Matrículas',
      description: 'Gestionar matrículas',
      route: '/matriculas',
      color: '#10b981'
    }
  ];

  const recentMatriculas = (data.matriculas || []).slice(-5).reverse();

  return (
    <Layout>
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Gestión de Matrículas</h1>
            <p className="dashboard-subtitle">Panel de control administrativo</p>
          </div>
          <button className="btn-create" onClick={() => navigate('/matriculas')}>
            <span className="btn-icon">+</span>
            NUEVA MATRÍCULA
          </button>
        </div>



        <div className="dashboard-grid">
          <div className="dashboard-section">
            <div className="section-header">
              <h3 className="section-title">Acciones Rápidas</h3>
            </div>
            <div className="quick-actions-grid">
              {quickActions.map((action, index) => (
                <button
                  key={index}
                  className="quick-action-card"
                  onClick={() => navigate(action.route)}
                  style={{ borderLeftColor: action.color }}
                >
                  <span className="action-icon" style={{ color: action.color }}>{action.icon}</span>
                  <div className="action-content">
                    <h4 className="action-title">{action.title}</h4>
                    <p className="action-description">{action.description}</p>
                  </div>
                  <svg className="action-arrow" viewBox="0 0 24 24" fill="none">
                    <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              ))}
            </div>
          </div>


        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
