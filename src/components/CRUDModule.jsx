import { useState } from 'react';
import { FaPlus } from 'react-icons/fa';
import { useData } from '../context/DataContext';
import Modal from './Modal';
import Table from './Table';
import FormGenerator from './FormGenerator';

const CRUDModule = ({ entityKey, title }) => {
  const { data, entities, createItem, updateItem, deleteItem } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [notification, setNotification] = useState(null);

  const entity = entities[entityKey];
  const entityData = data[entity.name] || [];

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData(item);
    } else {
      setEditingItem(null);
      setFormData({});
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const requiredFields = entity.fields.filter(f => f.required);
    const missingFields = requiredFields.filter(f => !formData[f.name]);
    
    if (missingFields.length > 0) {
      showNotification('Por favor, complete todos los campos requeridos', 'error');
      return;
    }

    let result;
    if (editingItem) {
      result = await updateItem(entity.name, editingItem.id, formData);
      showNotification(result.success ? `${entity.singular} actualizado correctamente` : result.message, result.success ? 'success' : 'error');
    } else {
      result = await createItem(entity.name, formData);
      showNotification(result.success ? `${entity.singular} creado correctamente` : result.message, result.success ? 'success' : 'error');
    }

    if (result.success) {
      handleCloseModal();
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`¿Está seguro de eliminar este registro?`)) return;

    const result = await deleteItem(entity.name, item.id, entity.name === entities.entity3.name ? null : entities.entity3.name);
    showNotification(result.success ? `${entity.singular} eliminado correctamente` : result.message, result.success ? 'success' : 'error');
  };

  const columns = entity.fields
    .filter(f => f.type !== 'textarea')
    .map(field => ({
      header: field.label,
      accessor: field.name,
      render: field.relatedEntity ? (value) => {
        const relatedEntity = entities[field.relatedEntity];
        const relatedItem = data[relatedEntity.name]?.find(item => item.id === value);
        return relatedItem ? relatedItem.nombre : value;
      } : null
    }));

  return (
    <div className="crud-module">
      <div className="module-header">
        <h2>{title}</h2>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          <FaPlus /> Nuevo {entity.singular}
        </button>
      </div>

      {notification && (
        <div className={`notification notification-${notification.type}`}>
          {notification.message}
        </div>
      )}

      <Table
        data={entityData}
        columns={columns}
        onEdit={handleOpenModal}
        onDelete={handleDelete}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingItem ? `Editar ${entity.singular}` : `Nuevo ${entity.singular}`}
      >
        <FormGenerator
          fields={entity.fields}
          formData={formData}
          onChange={setFormData}
          onSubmit={handleSubmit}
          submitLabel={editingItem ? 'Actualizar' : 'Crear'}
        />
      </Modal>
    </div>
  );
};

export default CRUDModule;
