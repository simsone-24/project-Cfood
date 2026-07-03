import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AlternateEmailOutlinedIcon from '@mui/icons-material/AlternateEmailOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import DeliveryDiningOutlinedIcon from '@mui/icons-material/DeliveryDiningOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [identifier, setIdentifier] = useState(localStorage.getItem('rememberCustomer') || '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(Boolean(localStorage.getItem('rememberCustomer')));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      const response = await signIn({ identifier, password });
      if (remember) {
        localStorage.setItem('rememberCustomer', identifier);
      } else {
        localStorage.removeItem('rememberCustomer');
      }
      const user = response.data.user;
      navigate(user?.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <main className="register-page login-page">
      <section className="register-shell login-shell">
        <aside className="register-showcase login-showcase">
          <div className="register-showcase-content">
            <h2>Welcome Back</h2>
            <p>Sign in to reorder your favorites and track fresh seafood deliveries.</p>
            <ul>
              <li>
                <ShieldOutlinedIcon fontSize="small" />
                <span><strong>Fresh &amp; Quality</strong>Premium seafood selection</span>
              </li>
              <li>
                <DeliveryDiningOutlinedIcon fontSize="small" />
                <span><strong>Fast Delivery</strong>Track every order easily</span>
              </li>
              <li>
                <CreditCardOutlinedIcon fontSize="small" />
                <span><strong>Secure Account</strong>Protected checkout and history</span>
              </li>
            </ul>
          </div>
        </aside>

        <section className="register-card login-card">
          <div className="register-brand">
            <div className="register-logo">SF</div>
            <div>
              <strong>SeaFresh</strong>
              <span>Fresh from the Ocean</span>
            </div>
          </div>
          <h1>Login to your account</h1>
          <p>{location.state?.message || 'Enter your email or mobile number to continue'}</p>

          <form onSubmit={handleSubmit}>
          <label className="register-field">
            <span>Email or Mobile Number</span>
            <div>
              <AlternateEmailOutlinedIcon fontSize="small" />
              <input type="text" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="Enter email or mobile number" required />
            </div>
          </label>
          <label className="register-field">
            <span>Password</span>
            <div>
              <LockOutlinedIcon fontSize="small" />
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required />
              <button className="register-eye" type="button" onClick={() => setShowPassword((show) => !show)} aria-label="Toggle password visibility">
                {showPassword ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
              </button>
            </div>
          </label>

          <div className="login-row">
            <label>
              <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
              Remember me
            </label>
            <button type="button" onClick={() => setError('Forgot password is planned for OTP/email recovery in the next phase.')}>Forgot password?</button>
          </div>

          {error && <p className="register-notice is-error">{error}</p>}
          <button className="register-submit" type="submit">Login</button>
          <button className="google-login" type="button" onClick={() => setError('Google login is planned as a future enhancement.')}>Continue with Google</button>
          </form>

          <p className="register-login">Don&apos;t have an account? <Link to="/register">Create one</Link></p>
        </section>
      </section>
    </main>
  );
};

export default Login;
