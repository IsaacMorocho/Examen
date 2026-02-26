import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout';
import '../styles/Modulos.css';

const MisMatriculas = () => {
  const { user } = useAuth();
  const { matriculas, materias, eliminarMatricula } = useData();

  const misMatriculas = matriculas.filter(m => m.estudianteId === user?.estudianteId);

  const obtenerNombreMateria = (materiaId) => {
    const materia = materias.find(m => m.id === materiaId);
    return materia ? materia.nombre : 'Desconocida';
  };

  const obtenerCodigoMateria = (materiaId) => {
    const materia = materias.find(m => m.id === materiaId);
    return materia ? materia.codigo : 'N/A';
  };

  const obtenerCreditosMateria = (materiaId) => {
    const materia = materias.find(m => m.id === materiaId);
    return materia ? materia.creditos : 0;
  };

  const handleEliminar = (id) => {
    if (window.confirm('¿Está seguro de eliminar esta matrícula?')) {
      eliminarMatricula(id);
    }
  };

  const totalCreditos = misMatriculas.reduce((acc, m) => acc + obtenerCreditosMateria(m.materiaId), 0);

  return (
    <Layout>
      <div className="modulo-container">
        <h1>Bienvenido - {user?.nombre}</h1>
        <h2>Mis Matrículas</h2>

        <div className="tabla-container">
          <h3>Materias Matriculadas</h3>
          {misMatriculas.length === 0 ? (
            <p className="no-data">No tienes matrículas registradas.</p>
          ) : (
            <>
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Materia</th>
                    <th>Créditos</th>
                    <th>Período</th>
                    <th>Fecha de Matrícula</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {misMatriculas.map((matricula) => (
                    <tr key={matricula.id}>
                      <td>{obtenerCodigoMateria(matricula.materiaId)}</td>
                      <td>{obtenerNombreMateria(matricula.materiaId)}</td>
                      <td>{obtenerCreditosMateria(matricula.materiaId)}</td>
                      <td>{matricula.periodo}</td>
                      <td>{matricula.fecha}</td>
                      <td>
                        <button 
                          className="btn-eliminar"
                          onClick={() => handleEliminar(matricula.id)}
                        >
                          Dar de Baja
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="resumen-creditos">
                <p><strong>Total de Créditos Matriculados:</strong> {totalCreditos}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default MisMatriculas;
