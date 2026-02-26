import Layout from '../components/Layout';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';
import '../styles/Modulos.css';

const Materias = () => {
  const { token } = useAuth();
  const [materias, setMaterias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMateriaId, setEditingMateriaId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    codigo: '',
    descripcion: '',
    creditos: ''
  });
  const [errors, setErrors] = useState({});
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchMaterias();
  }, [token]);

  const fetchMaterias = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const response = await fetch(`${API_URL}/materias`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        setMaterias(data.materias || []);
      }
    } catch (error) {
      console.error('Error al obtener materias:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'creditos') {
      if (value && !/^\d*$/.test(value)) {
        return;
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenModal = (materia = null) => {
    if (materia) {
      setEditingMateriaId(materia._id);
      setFormData({
        nombre: materia.nombre || '',
        codigo: materia.codigo || '',
        descripcion: materia.descripcion || '',
        creditos: materia.creditos ? materia.creditos.toString() : ''
      });
    } else {
      setEditingMateriaId(null);
      setFormData({
        nombre: '',
        codigo: '',
        descripcion: '',
        creditos: ''
      });
    }
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingMateriaId(null);
    setFormData({
      nombre: '',
      codigo: '',
      descripcion: '',
      creditos: ''
    });
    setErrors({});
  };

  const handleDelete = async (materiaId) => {
    if (!window.confirm('¿Está seguro de eliminar esta materia? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const response = await fetch(`${API_URL}/materias/eliminar/${materiaId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        showNotification('Materia eliminada exitosamente', 'success');
        fetchMaterias();
      } else {
        showNotification(data.msg || 'Error al eliminar materia', 'error');
      }
    } catch (error) {
      console.error('Error al eliminar materia:', error);
      showNotification('Error de conexión con el servidor', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const newErrors = {};
    
    if (!formData.codigo || formData.codigo.trim().length < 2) {
      newErrors.codigo = 'El código debe tener mínimo 2 caracteres';
    }
    
    if (!formData.descripcion || formData.descripcion.trim().length < 10) {
      newErrors.descripcion = 'La descripción debe tener mínimo 10 caracteres';
    }
    
    const creditos = parseInt(formData.creditos);
    if (!formData.creditos) {
      newErrors.creditos = 'Los créditos son requeridos';
    } else if (isNaN(creditos)) {
      newErrors.creditos = 'Los créditos deben ser un número';
    } else if (creditos < 1) {
      newErrors.creditos = 'Los créditos deben ser mínimo 1';
    } else if (creditos > 10) {
      newErrors.creditos = 'Los créditos deben ser máximo 10';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showNotification('Por favor, corrija los errores en el formulario', 'error');
      return;
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL;
      
      let response;
      if (editingMateriaId) {
        response = await fetch(`${API_URL}/materias/actualizar/${editingMateriaId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...formData,
            creditos: parseInt(formData.creditos)
          })
        });
      } else {
        response = await fetch(`${API_URL}/materias/crear`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...formData,
            creditos: parseInt(formData.creditos)
          })
        });
      }

      const data = await response.json();

      if (response.ok) {
        showNotification(
          editingMateriaId ? 'Materia actualizada exitosamente' : 'Materia creada exitosamente',
          'success'
        );
        handleCloseModal();
        fetchMaterias();
      } else {
        if (data.errores && Array.isArray(data.errores)) {
          const fieldErrors = {};
          data.errores.forEach(error => {
            if (error.path) {
              fieldErrors[error.path] = error.msg;
            }
          });
          setErrors(fieldErrors);
        } else {
          showNotification(data.msg || `Error al ${editingMateriaId ? 'actualizar' : 'crear'} materia`, 'error');
        }
      }
    } catch (error) {
      console.error('Error al procesar materia:', error);
      showNotification('Error de conexión con el servidor', 'error');
    }
  };

  return (
    <Layout>
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Gestión de Materias</h1>
            <p className="dashboard-subtitle">Administración de materias disponibles</p>
          </div>
          <button 
            className="btn-create" 
            onClick={handleOpenModal}
          >
            <span className="btn-icon">+</span>
            NUEVA MATERIA
          </button>
        </div>

        {notification && (
          <div className={`notification notification-${notification.type}`} style={{
            padding: '1rem',
            marginBottom: '1rem',
            borderRadius: '8px',
            backgroundColor: notification.type === 'success' ? '#10b981' : '#ef4444',
            color: 'white'
          }}>
            {notification.message}
          </div>
        )}

        <div className="dashboard-section">
          <div className="section-header">
            <h3 className="section-title">Lista de Materias</h3>
            <span className="section-info">{materias.length} REGISTRADAS</span>
          </div>
          
          {loading ? (
            <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Cargando...</p>
          ) : (
            <div className="recent-table">
              <table>
                <thead>
                  <tr>
                    <th>NOMBRE</th>
                    <th>CÓDIGO</th>
                    <th>DESCRIPCIÓN</th>
                    <th>CRÉDITOS</th>
                    <th>FECHA CREACIÓN</th>
                    <th>ACCIONES</th>
                  </tr>
                </thead>
                <tbody>
                  {materias.map((materia) => (
                    <tr key={materia._id}>
                      <td>
                        <div className="student-cell">
                          <div className="student-avatar">
                            {materia.nombre?.[0]?.toUpperCase() || 'M'}
                          </div>
                          <span>{materia.nombre}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{
                          backgroundColor: '#1e293b',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '6px',
                          fontWeight: 'bold',
                          color: '#3b82f6'
                        }}>
                          {materia.codigo}
                        </span>
                      </td>
                      <td style={{ maxWidth: '300px' }}>{materia.descripcion}</td>
                      <td>
                        <span style={{
                          backgroundColor: '#10b981',
                          color: 'white',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '6px',
                          fontWeight: 'bold'
                        }}>
                          {materia.creditos}
                        </span>
                      </td>
                      <td>{new Date(materia.createdAt).toLocaleDateString('es-ES')}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleOpenModal(materia)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#3b82f6',
                              cursor: 'pointer',
                              fontSize: '1.2rem',
                              padding: '0.25rem 0.5rem',
                              transition: 'color 0.2s'
                            }}
                            title="Editar materia"
                            onMouseOver={(e) => e.target.style.color = '#2563eb'}
                            onMouseOut={(e) => e.target.style.color = '#3b82f6'}
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDelete(materia._id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#ef4444',
                              cursor: 'pointer',
                              fontSize: '1.2rem',
                              padding: '0.25rem 0.5rem',
                              transition: 'color 0.2s'
                            }}
                            title="Eliminar materia"
                            onMouseOver={(e) => e.target.style.color = '#dc2626'}
                            onMouseOut={(e) => e.target.style.color = '#ef4444'}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {materias.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                        No hay materias registradas
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={handleCloseModal} style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{
              backgroundColor: '#1e293b',
              borderRadius: '12px',
              padding: '2rem',
              maxWidth: '600px',
              width: '90%',
              maxHeight: '85vh',
              overflowY: 'auto',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
              margin: '0 auto'
            }}>
              <div className="modal-header" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ color: '#fff', margin: 0 }}>
                  {editingMateriaId ? 'Actualizar Materia' : 'Crear Nueva Materia'}
                </h2>
                <button 
                  onClick={handleCloseModal}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#94a3b8',
                    fontSize: '1.5rem',
                    cursor: 'pointer'
                  }}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Nombre *
                    </label>
                    <input
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleInputChange}
                      placeholder="Bases de Datos"
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: errors.nombre ? '1px solid #ef4444' : '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.nombre && <span style={{ color: '#ef4444', fontSize: '0.875rem', display: 'block', marginTop: '0.25rem' }}>{errors.nombre}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Código * (mínimo 2 caracteres)
                    </label>
                    <input
                      type="text"
                      name="codigo"
                      value={formData.codigo}
                      onChange={handleInputChange}
                      placeholder="BDD555"
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: errors.codigo ? '1px solid #ef4444' : '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.codigo && <span style={{ color: '#ef4444', fontSize: '0.875rem', display: 'block', marginTop: '0.25rem' }}>{errors.codigo}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Descripción * (mínimo 10 caracteres)
                    </label>
                    <textarea
                      name="descripcion"
                      value={formData.descripcion}
                      onChange={handleInputChange}
                      placeholder="Descripción detallada de la materia..."
                      required
                      rows="4"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: errors.descripcion ? '1px solid #ef4444' : '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff',
                        resize: 'vertical',
                        fontFamily: 'inherit'
                      }}
                    />
                    {errors.descripcion && <span style={{ color: '#ef4444', fontSize: '0.875rem', display: 'block', marginTop: '0.25rem' }}>{errors.descripcion}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Créditos * (1-10)
                    </label>
                    <input
                      type="text"
                      name="creditos"
                      value={formData.creditos}
                      onChange={handleInputChange}
                      placeholder="3"
                      required
                      maxLength="2"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: errors.creditos ? '1px solid #ef4444' : '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.creditos && <span style={{ color: '#ef4444', fontSize: '0.875rem', display: 'block', marginTop: '0.25rem' }}>{errors.creditos}</span>}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      backgroundColor: '#334155',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#475569'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#334155'}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      backgroundColor: '#3b82f6',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
                    onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
                  >
                    {editingMateriaId ? 'Actualizar Materia' : 'Crear Materia'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Materias;
