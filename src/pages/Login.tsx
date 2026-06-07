import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import testtubemanImg from '../assets/testtubeman.png';
import logoImg from '../assets/logo.png';

interface LoginFormInputs {
  userId: string;
  password: 'admin';
}

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormInputs>();

  const onSubmit = async (data: LoginFormInputs) => {
    setApiError(null);
    setIsSubmitting(true);
    try {
      await login(data.userId, data.password);
      navigate('/dashboard');
    } catch (err: any) {
      setApiError(err.message || 'Login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-split-container">
      {/* Left side: Cartoon illustration */}
      <div className="login-left-panel">
        <img src={testtubemanImg} alt="Mascot Typing Illustration" className="login-illustration" />
      </div>

      {/* Right side: Login form */}
      <div className="login-right-panel">
        <div className="login-form-container">
          {/* Logo row */}
          <div className="login-logo-row">
            <img src={logoImg} alt="Preproute Logo" style={{ height: '40px', objectFit: 'contain' }} />
          </div>

          {/* Heading */}
          <div className="login-header-group">
            <h2>Login</h2>
            <p>Use your company provided Login credentials</p>
          </div>

          {apiError && (
            <div style={{
              backgroundColor: 'var(--danger-light)',
              color: 'var(--danger)',
              padding: '12px',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 500
            }}>
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="form-group">
              <label htmlFor="userId">User ID</label>
              <input
                id="userId"
                type="text"
                placeholder="Enter User ID"
                className="input-field"
                style={{ padding: '14px 16px' }}
                {...register('userId', { required: 'User ID is required' })}
              />
              {errors.userId && <span style={{ color: 'var(--danger)', fontSize: '12px' }}>{errors.userId.message}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="Enter Password"
                className="input-field"
                style={{ padding: '14px 16px' }}
                {...register('password', { required: 'Password is required' })}
              />
              {errors.password && <span style={{ color: 'var(--danger)', fontSize: '12px' }}>{errors.password.message}</span>}
            </div>

            <span className="forgot-password-link">Forgot password?</span>

            <button
              type="submit"
              className="btn btn-primary"
              style={{
                width: '100%',
                justifyContent: 'center',
                height: '48px',
                marginTop: '10px',
                backgroundColor: '#5a82f7',
                fontSize: '14px'
              }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
