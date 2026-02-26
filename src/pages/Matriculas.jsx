import Layout from '../components/Layout';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';
import '../styles/Modulos.css';

const Matriculas = () => {
  const { token } = useAuth();
  const [matriculas, setMatriculas] = useState([]);
  const [estudiantes, setEstudiantes] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    codigo: '',
    descripcion: '',
    creditos: '',
    materia: [],
    estudiante: ''
  });
  const [errors, setErrors] = useState({});
  const [notification, setNotification] = useState(null);
  const [editingMatriculaId, setEditingMatriculaId] = useState(null);

  useEffect(() => {
    const loadAllData = async () => {
      await Promise.all([
        fetchEstudiantes(),
        fetchMaterias()
      ]);
      await fetchMatriculas();
    };
    
    if (token) {
      loadAllData();
    }
  }, [token]);

  const fetchMatriculas = async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const response = await fetch(`${API_URL}/matriculas`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        setMatriculas(data.matriculas || []);
      }
    } catch (error) {
      console.error('Error al obtener matrículas:', error);
    } finally {
      setLoading(false);
    }
  };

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
    }
  };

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

  const handleMateriasChange = (e) => {
    const options = Array.from(e.target.selectedOptions);
    const values = options.map(option => option.value);
    
    const totalCreditos = values.reduce((sum, materiaId) => {
      const materia = materias.find(m => m._id === materiaId);
      return sum + (materia ? materia.creditos : 0);
    }, 0);
    
    setFormData(prev => ({
      ...prev,
      materia: values,
      creditos: totalCreditos.toString()
    }));
    
    if (errors.materia) {
      setErrors(prev => ({
        ...prev,
        materia: ''
      }));
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenModal = (matricula = null) => {
    if (matricula) {
      setEditingMatriculaId(matricula._id);
      
      const estudianteId = typeof matricula.estudiante === 'object' 
        ? matricula.estudiante._id 
        : matricula.estudiante;
      
      const materiasIds = Array.isArray(matricula.materia)
        ? matricula.materia.map(m => typeof m === 'object' ? m._id : m)
        : [];
      
      setFormData({
        codigo: matricula.codigo || '',
        descripcion: matricula.descripcion || '',
        creditos: matricula.creditos || '',
        estudiante: estudianteId || '',
        materia: materiasIds
      });
    } else {
      setEditingMatriculaId(null);
      setFormData({
        codigo: '',
        descripcion: '',
        creditos: '',
        materia: [],
        estudiante: ''
      });
    }
    setErrors({});
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingMatriculaId(null);
    setFormData({
      codigo: '',
      descripcion: '',
      creditos: '',
      materia: [],
      estudiante: ''
    });
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    const newErrors = {};
    
    if (!formData.codigo || formData.codigo.trim().length < 2) {
      newErrors.codigo = 'El código debe tener mínimo 2 caracteres';
    }
    
    if (!formData.estudiante) {
      newErrors.estudiante = 'Debe seleccionar un estudiante';
    }
    
    if (!formData.materia || formData.materia.length === 0) {
      newErrors.materia = 'Debe seleccionar al menos una materia';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showNotification('Por favor, corrija los errores en el formulario', 'error');
      return;
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const url = editingMatriculaId 
        ? `${API_URL}/matriculas/actualizar/${editingMatriculaId}`
        : `${API_URL}/matriculas/crear`;
      
      const method = editingMatriculaId ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method: method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          codigo: formData.codigo,
          descripcion: formData.descripcion,
          creditos: formData.creditos || '0',
          materia: formData.materia,
          estudiante: formData.estudiante
        })
      });

      const data = await response.json();

      if (response.ok) {
        const mensaje = editingMatriculaId 
          ? 'Matrícula actualizada exitosamente'
          : 'Matrícula creada exitosamente';
        showNotification(mensaje, 'success');
        handleCloseModal();
        fetchMatriculas();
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
          const errorMsg = editingMatriculaId 
            ? 'Error al actualizar matrícula'
            : 'Error al crear matrícula';
          showNotification(data.msg || errorMsg, 'error');
        }
      }
    } catch (error) {
      console.error('Error al procesar matrícula:', error);
      showNotification('Error de conexión con el servidor', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta matrícula?')) {
      return;
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL;
      const response = await fetch(`${API_URL}/matriculas/eliminar/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        showNotification('Matrícula eliminada exitosamente', 'success');
        fetchMatriculas();
      } else {
        showNotification(data.msg || 'Error al eliminar matrícula', 'error');
      }
    } catch (error) {
      console.error('Error al eliminar matrícula:', error);
      showNotification('Error de conexión con el servidor', 'error');
    }
  };

  const getEstudianteNombre = (estudiante) => {
    if (typeof estudiante === 'object' && estudiante !== null) {
      return `${estudiante.nombre || ''} ${estudiante.apellido || ''}`.trim() || 'N/A';
    }
    const est = estudiantes.find(e => e._id === estudiante);
    return est ? `${est.nombre} ${est.apellido}` : 'N/A';
  };

  const getMateriasNombres = (matriculaMaterias) => {
    if (!matriculaMaterias || !Array.isArray(matriculaMaterias)) return 'N/A';
    
    return matriculaMaterias.map(item => {
      if (typeof item === 'object' && item !== null) {
        return item.nombre || 'N/A';
      }
      const materia = materias.find(m => m._id === item);
      return materia ? materia.nombre : 'N/A';
    }).join(', ');
  };

  return (
    <Layout>
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Gestión de Matrículas</h1>
            <p className="dashboard-subtitle">Administración de matrículas registradas</p>
          </div>
          <button 
            className="btn-create" 
            onClick={handleOpenModal}
          >
            <span className="btn-icon">+</span>
            NUEVA MATRÍCULA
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
            <h3 className="section-title">Lista de Matrículas</h3>
            <span className="section-info">{matriculas.length} REGISTRADAS</span>
          </div>
          
          {loading ? (
            <p style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Cargando...</p>
          ) : (
            <div className="recent-table">
              <table>
                <thead>
                  <tr>
                    <th>CÓDIGO</th>
                    <th>DESCRIPCIÓN</th>
                    <th>ESTUDIANTE</th>
                    <th>MATERIAS</th>
                    <th>CRÉDITOS</th>
                    <th>FECHA CREACIÓN</th>
                    <th>ACCIONES</th>
                  </tr>
                </thead>
                <tbody>
                  {matriculas.map((matricula) => (
                    <tr key={matricula._id}>
                      <td>
                        <span style={{
                          backgroundColor: '#1e293b',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '6px',
                          fontWeight: 'bold',
                          color: '#8b5cf6'
                        }}>
                          {matricula.codigo}
                        </span>
                      </td>
                      <td style={{ maxWidth: '250px' }}>{matricula.descripcion}</td>
                      <td>
                        <div className="student-cell">
                          <div className="student-avatar">
                            {getEstudianteNombre(matricula.estudiante)?.[0]?.toUpperCase() || 'E'}
                          </div>
                          <span>{getEstudianteNombre(matricula.estudiante)}</span>
                        </div>
                      </td>
                      <td style={{ maxWidth: '200px', fontSize: '0.875rem' }}>
                        {getMateriasNombres(matricula.materia)}
                      </td>
                      <td>
                        <span style={{
                          backgroundColor: '#10b981',
                          color: 'white',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '6px',
                          fontWeight: 'bold'
                        }}>
                          {matricula.creditos}
                        </span>
                      </td>
                      <td>{new Date(matricula.createdAt).toLocaleDateString('es-ES')}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleOpenModal(matricula)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#3b82f6',
                              cursor: 'pointer',
                              fontSize: '1.2rem',
                              padding: '0.25rem 0.5rem',
                              transition: 'color 0.2s'
                            }}
                            title="Editar matrícula"
                            onMouseOver={(e) => e.target.style.color = '#2563eb'}
                            onMouseOut={(e) => e.target.style.color = '#3b82f6'}
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDelete(matricula._id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#ef4444',
                              cursor: 'pointer',
                              fontSize: '1.2rem',
                              padding: '0.25rem 0.5rem',
                              transition: 'color 0.2s'
                            }}
                            title="Eliminar matrícula"
                            onMouseOver={(e) => e.target.style.color = '#dc2626'}
                            onMouseOut={(e) => e.target.style.color = '#ef4444'}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {matriculas.length === 0 && (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                        No hay matrículas registradas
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
                  {editingMatriculaId ? 'Editar Matrícula' : 'Crear Nueva Matrícula'}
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
                      Código * (mínimo 2 caracteres)
                    </label>
                    <input
                      type="text"
                      name="codigo"
                      value={formData.codigo}
                      onChange={handleInputChange}
                      placeholder="MAT002"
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
                      Descripción *
                    </label>
                    <textarea
                      name="descripcion"
                      value={formData.descripcion}
                      onChange={handleInputChange}
                      placeholder="Descripción de la matrícula..."
                      required
                      rows="3"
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
                      Estudiante *
                    </label>
                    <select
                      name="estudiante"
                      value={formData.estudiante}
                      onChange={handleInputChange}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: errors.estudiante ? '1px solid #ef4444' : '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="">Seleccione un estudiante</option>
                      {estudiantes.map(estudiante => (
                        <option key={estudiante._id} value={estudiante._id}>
                          {estudiante.nombre} {estudiante.apellido} - {estudiante.cedula}
                        </option>
                      ))}
                    </select>
                    {errors.estudiante && <span style={{ color: '#ef4444', fontSize: '0.875rem', display: 'block', marginTop: '0.25rem' }}>{errors.estudiante}</span>}
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Materias * (mantén Ctrl para seleccionar múltiples)
                    </label>
                    <select
                      name="materia"
                      value={formData.materia}
                      onChange={handleMateriasChange}
                      required
                      multiple
                      size="5"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: errors.materia ? '1px solid #ef4444' : '1px solid #334155',
                        borderRadius: '8px',
                        color: '#fff',
                        cursor: 'pointer'
                      }}
                    >
                      {materias.map(materia => (
                        <option key={materia._id} value={materia._id}>
                          {materia.nombre} ({materia.codigo}) - {materia.creditos} créditos
                        </option>
                      ))}
                    </select>
                    {errors.materia && <span style={{ color: '#ef4444', fontSize: '0.875rem', display: 'block', marginTop: '0.25rem' }}>{errors.materia}</span>}
                    <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', marginTop: '0.25rem' }}>
                      Seleccionadas: {formData.materia.length}
                    </span>
                  </div>

                  <div>
                    <label style={{ color: '#94a3b8', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
                      Créditos Totales (calculado automáticamente)
                    </label>
                    <input
                      type="text"
                      name="creditos"
                      value={formData.creditos || '0'}
                      readOnly
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        backgroundColor: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: '8px',
                        color: '#10b981',
                        fontWeight: 'bold',
                        cursor: 'not-allowed'
                      }}
                    />
                    <span style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', marginTop: '0.25rem' }}>
                      Se calcula sumando los créditos de las materias seleccionadas
                    </span>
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
                    Crear Matrícula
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

export default Matriculas;
