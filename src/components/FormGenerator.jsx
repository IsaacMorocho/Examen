import { useData } from '../context/DataContext';

const FormGenerator = ({ fields, formData, onChange, onSubmit, submitLabel = 'Guardar' }) => {
  const { data, entities } = useData();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onChange({ ...formData, [name]: value });
  };

  const renderField = (field) => {
    const commonProps = {
      id: field.name,
      name: field.name,
      value: formData[field.name] || '',
      onChange: handleInputChange,
      required: field.required,
      className: 'form-input'
    };

    switch (field.type) {
      case 'textarea':
        return <textarea {...commonProps} rows={4} />;
      
      case 'select':
        if (field.relatedEntity) {
          const relatedEntity = entities[field.relatedEntity];
          const relatedData = data[relatedEntity.name] || [];
          
          return (
            <select {...commonProps}>
              <option value="">Seleccione {relatedEntity.singular}</option>
              {relatedData.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre || item.codigo || item.id}
                </option>
              ))}
            </select>
          );
        }
        
        return (
          <select {...commonProps}>
            <option value="">Seleccione una opción</option>
            {field.options?.map((option, idx) => (
              <option key={idx} value={option}>
                {option}
              </option>
            ))}
          </select>
        );
      
      case 'number':
        return <input {...commonProps} type="number" min="0" step="any" />;
      
      case 'date':
        return <input {...commonProps} type="date" />;
      
      case 'email':
        return <input {...commonProps} type="email" />;
      
      default:
        return <input {...commonProps} type="text" />;
    }
  };

  return (
    <form onSubmit={onSubmit} className="generated-form">
      {fields.map((field, idx) => (
        <div key={idx} className="form-group">
          <label htmlFor={field.name}>
            {field.label}
            {field.required && <span className="required">*</span>}
          </label>
          {renderField(field)}
        </div>
      ))}
      <button type="submit" className="btn-primary">
        {submitLabel}
      </button>
    </form>
  );
};

export default FormGenerator;
