export const entities = {
  entity1: {
    name: import.meta.env.VITE_ENTITY_1_NAME || 'materias',
    label: import.meta.env.VITE_ENTITY_1_LABEL || 'Materias',
    singular: import.meta.env.VITE_ENTITY_1_SINGULAR || 'Materia',
    fields: [
      { name: 'codigo', label: 'Código', type: 'text', required: true },
      { name: 'nombre', label: 'Nombre', type: 'text', required: true },
      { name: 'creditos', label: 'Créditos', type: 'number', required: true },
      { name: 'descripcion', label: 'Descripción', type: 'textarea', required: false }
    ]
  },
  entity2: {
    name: import.meta.env.VITE_ENTITY_2_NAME || 'estudiantes',
    label: import.meta.env.VITE_ENTITY_2_LABEL || 'Estudiantes',
    singular: import.meta.env.VITE_ENTITY_2_SINGULAR || 'Estudiante',
    fields: [
      { name: 'cedula', label: 'Cédula', type: 'text', required: true },
      { name: 'nombre', label: 'Nombre', type: 'text', required: true },
      { name: 'apellido', label: 'Apellido', type: 'text', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true },
      { name: 'telefono', label: 'Teléfono', type: 'text', required: false },
      { name: 'direccion', label: 'Dirección', type: 'text', required: false }
    ]
  },
  entity3: {
    name: import.meta.env.VITE_ENTITY_3_NAME || 'matriculas',
    label: import.meta.env.VITE_ENTITY_3_LABEL || 'Matrículas',
    singular: import.meta.env.VITE_ENTITY_3_SINGULAR || 'Matrícula',
    fields: [
      { name: 'estudianteId', label: 'Estudiante', type: 'select', required: true, relatedEntity: 'entity2' },
      { name: 'materiaId', label: 'Materia', type: 'select', required: true, relatedEntity: 'entity1' },
      { name: 'fecha', label: 'Fecha', type: 'date', required: true },
      { name: 'estado', label: 'Estado', type: 'select', required: true, options: ['Activa', 'Completada', 'Retirada'] }
    ]
  }
};

export const getEntityConfig = (entityKey) => {
  return entities[entityKey] || null;
};
