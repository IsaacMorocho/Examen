import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Materias from './pages/Materias';
import Estudiantes from './pages/Estudiantes';
import Matriculas from './pages/Matriculas';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <DataProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/materias" element={
              <ProtectedRoute>
                <Materias />
              </ProtectedRoute>
            } />
            <Route path="/estudiantes" element={
              <ProtectedRoute>
                <Estudiantes />
              </ProtectedRoute>
            } />
            <Route path="/matriculas" element={
              <ProtectedRoute>
                <Matriculas />
              </ProtectedRoute>
            } />
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </DataProvider>
    </AuthProvider>
  );
}

export default App;
