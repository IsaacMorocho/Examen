import { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../services/api';
import { entities } from '../config/entities';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData debe ser usado dentro de un DataProvider');
  }
  return context;
};

const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true';

export const DataProvider = ({ children }) => {
  const [data, setData] = useState({
    [entities.entity1.name]: [],
    [entities.entity2.name]: [],
    [entities.entity3.name]: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!USE_MOCK_DATA) {
      const token = localStorage.getItem('token');
      if (token) {
        loadDataFromAPI();
      }
    } else {
      initializeMockData();
    }
  }, []);

  const initializeMockData = () => {
    const usuariosDefault = [
      { id: 1, nombre: 'Admin', email: 'admin@mail.com', password: '123456', rol: 'admin' },
      { id: 2, nombre: 'Juan Pérez', email: 'juan@mail.com', password: '123456', rol: 'admin' },
      { id: 3, nombre: 'Carlos López', email: 'carlos@mail.com', password: '123456', rol: 'estudiante', estudianteId: 1 },
      { id: 4, nombre: 'María García', email: 'maria@mail.com', password: '123456', rol: 'estudiante', estudianteId: 2 }
    ];

    const materiasDefault = [
      { id: 1, codigo: 'MAT001', nombre: 'Matemáticas', creditos: 4, descripcion: 'Matemáticas avanzadas' },
      { id: 2, codigo: 'FIS001', nombre: 'Física', creditos: 4, descripcion: 'Física general' },
      { id: 3, codigo: 'PROG001', nombre: 'Programación', creditos: 5, descripcion: 'Programación básica' }
    ];

    const estudiantesDefault = [
      { id: 1, cedula: '1234567890', nombre: 'Carlos', apellido: 'López', email: 'carlos@mail.com', telefono: '0987654321', direccion: 'Calle 123' },
      { id: 2, cedula: '0987654321', nombre: 'María', apellido: 'García', email: 'maria@mail.com', telefono: '0987654322', direccion: 'Av. Principal' }
    ];

    const matriculasDefault = [
      { id: 1, estudianteId: 1, materiaId: 1, fecha: '2026-02-20', estado: 'Activa' },
      { id: 2, estudianteId: 1, materiaId: 2, fecha: '2026-02-20', estado: 'Activa' },
      { id: 3, estudianteId: 2, materiaId: 1, fecha: '2026-02-21', estado: 'Activa' }
    ];

    const existingUsers = localStorage.getItem('usuarios');
    const needsUpdate = !existingUsers || !JSON.parse(existingUsers)[0]?.rol;

    if (needsUpdate) {
      localStorage.setItem('usuarios', JSON.stringify(usuariosDefault));
    }

    if (!localStorage.getItem(entities.entity1.name)) {
      localStorage.setItem(entities.entity1.name, JSON.stringify(materiasDefault));
    }
    if (!localStorage.getItem(entities.entity2.name)) {
      localStorage.setItem(entities.entity2.name, JSON.stringify(estudiantesDefault));
    }
    if (!localStorage.getItem(entities.entity3.name)) {
      localStorage.setItem(entities.entity3.name, JSON.stringify(matriculasDefault));
    }

    setData({
      [entities.entity1.name]: JSON.parse(localStorage.getItem(entities.entity1.name)) || [],
      [entities.entity2.name]: JSON.parse(localStorage.getItem(entities.entity2.name)) || [],
      [entities.entity3.name]: JSON.parse(localStorage.getItem(entities.entity3.name)) || [],
    });
  };

  const loadDataFromAPI = async () => {
    setLoading(true);
    setError(null);
    try {
      const [entity1Data, entity2Data, entity3Data] = await Promise.all([
        apiService.getAll(entities.entity1.name),
        apiService.getAll(entities.entity2.name),
        apiService.getAll(entities.entity3.name),
      ]);

      setData({
        [entities.entity1.name]: entity1Data.data || [],
        [entities.entity2.name]: entity2Data.data || [],
        [entities.entity3.name]: entity3Data.data || [],
      });
    } catch (err) {
      if (err.response?.status !== 401) {
        setError(err.message);
        console.error('Error al cargar datos:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  const createItem = async (entityName, item) => {
    try {
      const response = await apiService.create(entityName, item);

      if (USE_MOCK_DATA) {
        const newItem = { ...item, id: Date.now() };
        const updatedData = [...data[entityName], newItem];
        setData(prev => ({ ...prev, [entityName]: updatedData }));
        localStorage.setItem(entityName, JSON.stringify(updatedData));
        return { success: true, data: newItem };
      }

      setData(prev => ({ ...prev, [entityName]: [...prev[entityName], response.data] }));
      return { success: true, data: response.data };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const updateItem = async (entityName, id, updatedItem) => {
    try {
      await apiService.update(entityName, id, updatedItem);

      if (USE_MOCK_DATA) {
        const updatedData = data[entityName].map(item =>
          item.id === id ? { ...item, ...updatedItem } : item
        );
        setData(prev => ({ ...prev, [entityName]: updatedData }));
        localStorage.setItem(entityName, JSON.stringify(updatedData));
      } else {
        const updatedData = data[entityName].map(item =>
          item.id === id ? { ...item, ...updatedItem } : item
        );
        setData(prev => ({ ...prev, [entityName]: updatedData }));
      }

      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const deleteItem = async (entityName, id, relatedEntityName = null) => {
    if (relatedEntityName) {
      const hasRelated = data[relatedEntityName].some(
        item => item[`${entityName.slice(0, -1)}Id`] === id || item[`${entityName}Id`] === id
      );

      if (hasRelated) {
        return { success: false, message: `No se puede eliminar porque tiene registros relacionados.` };
      }
    }

    try {
      await apiService.delete(entityName, id);

      if (USE_MOCK_DATA) {
        const updatedData = data[entityName].filter(item => item.id !== id);
        setData(prev => ({ ...prev, [entityName]: updatedData }));
        localStorage.setItem(entityName, JSON.stringify(updatedData));
      } else {
        setData(prev => ({ ...prev, [entityName]: prev[entityName].filter(item => item.id !== id) }));
      }

      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  const getRelatedItems = (entityName, relatedEntityName, relatedId) => {
    return data[entityName].filter(item => item[`${relatedEntityName}Id`] === relatedId);
  };

  const refreshData = async () => {
    if (!USE_MOCK_DATA) {
      const token = localStorage.getItem('token');
      if (token) {
        await loadDataFromAPI();
      }
    }
  };

  const value = {
    data,
    loading,
    error,
    entities,
    createItem,
    updateItem,
    deleteItem,
    getRelatedItems,
    refreshData,
    refreshData: USE_MOCK_DATA ? initializeMockData : loadDataFromAPI,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
