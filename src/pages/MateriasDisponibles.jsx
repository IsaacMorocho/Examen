import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout';
import '../styles/Modulos.css';

const MateriasDisponibles = () => {
  const { user } = useAuth();
  const { materias, matriculas, agregarMatricula } = useData();
  const [mensaje, setMensaje] = useState('');
  const [periodoActual] = useState('2026-1');

  const materiasMatriculadas = matriculas
    .filter(m => m.estudianteId === user?.estudianteId)
    .map(m => m.materiaId);

  const handleMatricular = (materiaId) => {
    if (window.confirm('¿Desea matricularse en esta materia?')) {
      const resultado = agregarMatricula({
        estudianteId: user.estudianteId,
        materiaId: materiaId,
        periodo: periodoActual
      });

      if (resultado.success) {
        setMensaje('¡Matriculado exitosamente!');
      } else {
        setMensaje(resultado.message);
      }

      setTimeout(() => setMensaje(''), 3000);
    }
  };

  return (
    <Layout>
      <div className="modulo-container">
        <h1>Bienvenido - {user?.nombre}</h1>
        <h2>Materias Disponibles</h2>

        {mensaje && (
          <div className={`mensaje ${mensaje.includes('exitosamente') ? 'success' : 'error'}`}>
            {mensaje}
          </div>
        )}

        <div className="tabla-container">
          <h3>Catálogo de Materias - Período {periodoActual}</h3>
          {materias.length === 0 ? (
            <p className="no-data">No hay materias disponibles.</p>
          ) : (
            <table className="tabla">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Créditos</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {materias.map((materia) => {
                  const yaMatriculado = materiasMatriculadas.includes(materia.id);
                  return (
                    <tr key={materia.id}>
                      <td>{materia.codigo}</td>
                      <td>{materia.nombre}</td>
                      <td>{materia.creditos}</td>
                      <td>
                        {yaMatriculado ? (
                          <span style={{ color: 'green', fontWeight: 'bold' }}>
                            ✓ Matriculado
                          </span>
                        ) : (
                          <span style={{ color: '#64748b' }}>Disponible</span>
                        )}
                      </td>
                      <td>
                        {yaMatriculado ? (
                          <button className="btn-secondary" disabled style={{ opacity: 0.5 }}>
                            Ya Matriculado
                          </button>
                        ) : (
                          <button 
                            className="btn-primary"
                            onClick={() => handleMatricular(materia.id)}
                          >
                            Matricular
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default MateriasDisponibles;
