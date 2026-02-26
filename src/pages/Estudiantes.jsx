import Layout from '../components/Layout';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';
import '../styles/Modulos.css';

const Estudiantes = () => {
  const { token } = useAuth();
  const [estudiantes, setEstudiantes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEstudianteId, setEditingEstudianteId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    cedula: '',
    fecha_nacimiento: '',
    ciudad: '',
    direccion: '',
    telefono: '',
    email: ''
  });
  const [errors, setErrors] = useState({});
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchEstudiantes();
  }, [token]);

  const fetchEstudiantes = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const response = await fetch(`${API_URL}/estudiantes`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        setEstudiantes(data.estudiantes || []);
      }
    } catch (error) {
      console.error('Error al obtener estudiantes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'cedula' || name === 'telefono') {
      if (value && !/^\d*$/.test(value)) {
        return;
      }
      if (name === 'cedula' && value.length > 10) {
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

  const handleOpenModal = (estudiante = null) => {
    if (estudiante) {
      setEditingEstudianteId(estudiante._id);
      setFormData({
        nombre: estudiante.nombre,
        apellido: estudiante.apellido,
        cedula: estudiante.cedula,
        fecha_nacimiento: estudiante.fecha_nacimiento.split('T')[0],
        ciudad: estudiante.ciudad,
        direccion: estudiante.direccion,
        telefono: estudiante.telefono,
        email: estudiante.email
      });
    } else {
      setEditingEstudianteId(null);
      setFormData({
        nombre: '',
        apellido: '',
        cedula: '',
        fecha_nacimiento: '',
        ciudad: '',
        direccion: '',
        telefono: '',
        email: ''
      });
    }
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingEstudianteId(null);
    setFormData({
      nombre: '',
      apellido: '',
      cedula: '',
      fecha_nacimiento: '',
      ciudad: '',
      direccion: '',
      telefono: '',
      email: ''
    });
    setErrors({});
  };

  const handleDelete = async (estudianteId) => {
    if (!window.confirm('¿Está seguro de eliminar este estudiante? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const response = await fetch(`${API_URL}/estudiantes/eliminar/${estudianteId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        showNotification('Estudiante eliminado exitosamente', 'success');
        fetchEstudiantes();
      } else {
        showNotification(data.msg || 'Error al eliminar estudiante', 'error');
      }
    } catch (error) {
      console.error('Error al eliminar estudiante:', error);
      showNotification('Error de conexión con el servidor', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const newErrors = {};
    
    if (!formData.cedula || formData.cedula.length !== 10) {
      newErrors.cedula = 'La cédula debe tener exactamente 10 dígitos';
    } else if (!/^\d+$/.test(formData.cedula)) {
      newErrors.cedula = 'La cédula solo debe contener números';
    }
    
    if (!formData.telefono) {
      newErrors.telefono = 'El teléfono es requerido';
    } else if (!/^\d+$/.test(formData.telefono)) {
      newErrors.telefono = 'El teléfono solo debe contener números';
    }
    
    if (!formData.email) {
      newErrors.email = 'El email es requerido';
    } else if (!formData.email.includes('@')) {
      newErrors.email = 'El email debe contener @';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email debe tener un formato válido (ejemplo@dominio.com)';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showNotification('Por favor, corrija los errores en el formulario', 'error');
      return;
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL;
      
      let response;
      if (editingEstudianteId) {
        response = await fetch(`${API_URL}/estudiantes/actualizar/${editingEstudianteId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });
      } else {
        response = await fetch(`${API_URL}/estudiantes/crear`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        });
      }

      const data = await response.json();

      if (response.ok) {
        showNotification(
          editingEstudianteId ? 'Estudiante actualizado exitosamente' : 'Estudiante creado exitosamente',
          'success'
        );
        handleCloseModal();
        fetchEstudiantes();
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
          showNotification(data.msg || `Error al ${editingEstudianteId ? 'actualizar' : 'crear'} estudiante`, 'error');
        }
      }
    } catch (error) {
      console.error('Error al procesar estudiante:', error);
      showNotification('Error de conexión con el servidor', 'error');
    }
  };

  return (
    <Layout>
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Gestión de Estudiantes</h1>
            <p className="dashboard-subtitle">Administración de estudiantes registrados</p>
          </div>
          <button 
            className="btn-create" 
            onClick={() => handleOpenModal()}
          >
            <span className="btn-icon">+</span>
            NUEVO ESTUDIANTE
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
            <h3 className="section-title">Lista de Estudiantes</h3>
            <span className="section-info">{estudiantes.length} REGISTRADOS</span>
          </div>
          
          {loading ? (
            <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Cargando...</p>
          ) : (
            <div className="recent-table">
              <table>
                <thead>
                  <tr>
                    <th>NOMBRE</th>
                    <th>CÉDULA</th>
                    <th>EMAIL</th>
                    <th>TELÉFONO</th>
                    <th>CIUDAD</th>
                    <th>FECHA NACIMIENTO</th>
                    <th>ACCIONES</th>
                  </tr>
                </thead>
                <tbody>
                  {estudiantes.map((estudiante) => (
                    <tr key={estudiante._id}>
                      <td>
                        <div className="student-cell">
                          <div className="student-avatar">
                            {estudiante.nombre?.[0]?.toUpperCase() || 'E'}
                          </div>
                          <span>{estudiante.nombre} {estudiante.apellido}</span>
                        </div>
                      </td>
                      <td>{estudiante.cedula}</td>
                      <td>{estudiante.email}</td>
                      <td>{estudiante.telefono}</td>
                      <td>{estudiante.ciudad}</td>
                      <td>{new Date(estudiante.fecha_nacimiento).toLocaleDateString('es-ES')}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleOpenModal(estudiante)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#3b82f6',
                              cursor: 'pointer',
                              fontSize: '1.2rem',
                              padding: '0.25rem 0.5rem',
                              transition: 'color 0.2s'
                            }}
                            title="Editar estudiante"
                            onMouseOver={(e) => e.target.style.color = '#2563eb'}
                            onMouseOut={(e) => e.target.style.color = '#3b82f6'}
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDelete(estudiante._id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#ef4444',
                              cursor: 'pointer',
                              fontSize: '1.2rem',
                              padding: '0.25rem 0.5rem',
                              transition: 'color 0.2s'
                            }}
                            title="Eliminar estudiante"
                            onMouseOver={(e) => e.target.style.color = '#dc2626'}
                            onMouseOut={(e) => e.target.style.color = '#ef4444'}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {estudiantes.length === 0 && (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                        No hay estudiantes registrados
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
                  {editingEstudianteId ? 'Actualizar Estudiante' : 'Crear Nuevo Estudiante'}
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
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.nombre && <span style={{ color: '#ef4444', fontSize: '0.875rem' }}>{errors.nombre}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Apellido *
                    </label>
                    <input
                      type="text"
                      name="apellido"
                      value={formData.apellido}
                      onChange={handleInputChange}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.apellido && <span style={{ color: '#ef4444', fontSize: '0.875rem' }}>{errors.apellido}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Cédula * (10 dígitos)
                    </label>
                    <input
                      type="text"
                      name="cedula"
                      value={formData.cedula}
                      onChange={handleInputChange}
                      placeholder="1234567890"
                      required
                      maxLength="10"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: errors.cedula ? '1px solid #ef4444' : '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.cedula && <span style={{ color: '#ef4444', fontSize: '0.875rem', display: 'block', marginTop: '0.25rem' }}>{errors.cedula}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Fecha de Nacimiento *
                    </label>
                    <input
                      type="date"
                      name="fecha_nacimiento"
                      value={formData.fecha_nacimiento}
                      onChange={handleInputChange}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.fecha_nacimiento && <span style={{ color: '#ef4444', fontSize: '0.875rem' }}>{errors.fecha_nacimiento}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Ciudad *
                    </label>
                    <input
                      type="text"
                      name="ciudad"
                      value={formData.ciudad}
                      onChange={handleInputChange}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.ciudad && <span style={{ color: '#ef4444', fontSize: '0.875rem' }}>{errors.ciudad}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Dirección *
                    </label>
                    <input
                      type="text"
                      name="direccion"
                      value={formData.direccion}
                      onChange={handleInputChange}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.direccion && <span style={{ color: '#ef4444', fontSize: '0.875rem' }}>{errors.direccion}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Teléfono * (solo números)
                    </label>
                    <input
                      type="text"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleInputChange}
                      placeholder="0987654321"
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: errors.telefono ? '1px solid #ef4444' : '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.telefono && <span style={{ color: '#ef4444', fontSize: '0.875rem', display: 'block', marginTop: '0.25rem' }}>{errors.telefono}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Email * (ejemplo@dominio.com)
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="ejemplo@gmail.com"
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: errors.email ? '1px solid #ef4444' : '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    {errors.email && <span style={{ color: '#ef4444', fontSize: '0.875rem', display: 'block', marginTop: '0.25rem' }}>{errors.email}</span>}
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
                    {editingEstudianteId ? 'Actualizar Estudiante' : 'Crear Estudiante'}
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

export default Estudiantes;
