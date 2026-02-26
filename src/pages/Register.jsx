import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/Login.css';

const Register = () => {
    const [formData, setFormData] = useState({
        nombre: '',
        apellido: '',
        email: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [generalError, setGeneralError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setGeneralError('');
        setLoading(true);

        try {
            const API_URL = import.meta.env.VITE_API_URL;
            const response = await fetch(`${API_URL}/auth/registrar`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            } else {
                if (data.errores && Array.isArray(data.errores)) {
                    const fieldErrors = {};
                    data.errores.forEach(error => {
                        if (error.path) {
                            if (fieldErrors[error.path]) {
                                fieldErrors[error.path] += ` ${error.msg}`;
                            } else {
                                fieldErrors[error.path] = error.msg;
                            }
                        }
                    });
                    setErrors(fieldErrors);
                } else if (data.msg) {
                    setGeneralError(data.msg);
                } else {
                    setGeneralError('Ocurrió un error al registrar el usuario.');
                }
            }
        } catch (error) {
            console.error('Error al registrar:', error);
            setGeneralError('Error de conexión con el servidor. Intente nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <header className="login-header">
                <div className="logo-section">
                    <svg className="logo-icon" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                        <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <span className="logo-text">Admin</span>
                </div>
                <div className="header-actions">
                    <Link to="/login" className="header-btn" style={{ textDecoration: 'none' }}>
                        Iniciar Sesión
                    </Link>
                </div>
            </header>

            <div className="login-content">
                <div className="login-card">
                    <h1 className="login-title">Crear Cuenta</h1>
                    <p className="login-subtitle">Ingrese sus datos</p>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="nombre">NOMBRE</label>
                                <input
                                    type="text"
                                    id="nombre"
                                    name="nombre"
                                    value={formData.nombre}
                                    onChange={handleChange}
                                    placeholder="Juan"
                                    autoComplete="given-name"
                                    className={errors.nombre ? 'input-error' : ''}
                                />
                                {errors.nombre && <span className="field-error">{errors.nombre}</span>}
                            </div>

                            <div className="form-group">
                                <label htmlFor="apellido">APELLIDO</label>
                                <input
                                    type="text"
                                    id="apellido"
                                    name="apellido"
                                    value={formData.apellido}
                                    onChange={handleChange}
                                    placeholder="Pérez"
                                    autoComplete="family-name"
                                    className={errors.apellido ? 'input-error' : ''}
                                />
                                {errors.apellido && <span className="field-error">{errors.apellido}</span>}
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">CORREO ELECTRONICO</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="admin@email.com"
                                autoComplete="email"
                                className={errors.email ? 'input-error' : ''}
                            />
                            {errors.email && <span className="field-error">{errors.email}</span>}
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">CONTRASEÑA</label>
                            <div className="password-input-wrapper">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="••••••••"
                                    autoComplete="new-password"
                                    className={errors.password ? 'input-error' : ''}
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <svg viewBox="0 0 24 24" fill="none">
                                        {showPassword ? (
                                            <path d="M12 5C7 5 2.73 8.11 1 12.5 2.73 16.89 7 20 12 20s9.27-3.11 11-7.5C21.27 8.11 17 5 12 5zm0 12.5c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="currentColor" />
                                        ) : (
                                            <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z" fill="currentColor" />
                                        )}
                                    </svg>
                                </button>
                            </div>
                            {errors.password && <span className="field-error">{errors.password}</span>}
                        </div>

                        {generalError && <div className="error-message">{generalError}</div>}
                        {success && <div className="success-message">Registro exitoso! Redirigiendo al login...</div>}

                        <button type="submit" className="btn-signin" disabled={loading}>
                            {loading ? 'CREANDO CUENTA...' : 'CREAR CUENTA'}
                        </button>
                    </form>

                    <p className="register-link">
                        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
                    </p>

                </div>
            </div>

            <footer className="login-footer">
                <span className="footer-item"></span>
                <span className="footer-item">ESFOT</span>
            </footer>
        </div>
    );
};

export default Register;
