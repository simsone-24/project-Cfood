import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import AlternateEmailOutlinedIcon from '@mui/icons-material/AlternateEmailOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import DeliveryDiningOutlinedIcon from '@mui/icons-material/DeliveryDiningOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ fullName: '', email: '', mobile: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (form.password.length >= 8) score += 1;
    if (/[A-Z]/.test(form.password)) score += 1;
    if (/[0-9]/.test(form.password)) score += 1;
    if (/[^A-Za-z0-9]/.test(form.password)) score += 1;
    return score;
  }, [form.password]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.email.trim() && !form.mobile.trim()) {
      setError('Either email address or mobile number is required.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Password and confirm password must match.');
      return;
    }
    if (passwordStrength < 3) {
      setError('Use at least 8 characters with uppercase, number, or symbol.');
      return;
    }

    try {
      await signUp(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <main className="register-page">
      <section className="register-shell">
        <aside className="register-showcase">
          <div className="register-showcase-content">
            <h2>Join SeaFresh</h2>
            <p>Create an account and enjoy the best seafood shopping experience.</p>
            <ul>
              <li>
                <ShieldOutlinedIcon fontSize="small" />
                <span><strong>Fresh &amp; Quality</strong>100% fresh seafood</span>
              </li>
              <li>
                <DeliveryDiningOutlinedIcon fontSize="small" />
                <span><strong>Fast Delivery</strong>Quick delivery at your doorstep</span>
              </li>
              <li>
                <CreditCardOutlinedIcon fontSize="small" />
                <span><strong>Secure Payment</strong>Safe and secure transactions</span>
              </li>
            </ul>
          </div>
        </aside>

        <section className="register-card">
          <div className="register-brand">
            <div className="register-logo">SF</div>
            <div>
              <strong>SeaFresh</strong>
              <span>Fresh from the Ocean</span>
            </div>
          </div>
          <h1>Create your account</h1>
          <p>Fill in the details to get started</p>

          <form onSubmit={handleSubmit}>
          <label className="register-field">
            <span>Full Name</span>
            <div>
              <AccountCircleOutlinedIcon fontSize="small" />
              <input name="fullName" type="text" value={form.fullName} onChange={handleChange} placeholder="Enter your full name" required />
            </div>
          </label>
          <label className="register-field">
            <span>Email Address</span>
            <div>
              <AlternateEmailOutlinedIcon fontSize="small" />
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Enter your email" />
            </div>
          </label>
          <label className="register-field">
            <span>Mobile Number (Optional)</span>
            <div>
              <PhoneOutlinedIcon fontSize="small" />
              <input name="mobile" type="tel" value={form.mobile} onChange={handleChange} placeholder="Enter your mobile number" />
            </div>
          </label>
          <label className="register-field">
            <span>Password</span>
            <div>
              <LockOutlinedIcon fontSize="small" />
              <input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} placeholder="Enter your password" required />
              <button className="register-eye" type="button" onClick={() => setShowPassword((show) => !show)} aria-label="Toggle password visibility">
                {showPassword ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
              </button>
            </div>
          </label>
          <div className={`strength-meter score-${passwordStrength}`}><span /></div>
          <label className="register-field">
            <span>Confirm Password</span>
            <div>
              <LockOutlinedIcon fontSize="small" />
              <input name="confirmPassword" type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={handleChange} placeholder="Confirm your password" required />
              <button className="register-eye" type="button" onClick={() => setShowPassword((show) => !show)} aria-label="Toggle password visibility">
                {showPassword ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
              </button>
            </div>
          </label>
          <p className={`register-notice ${error ? 'is-error' : ''}`}>
            {error || 'Either email or mobile number is required'}
          </p>
          <button className="register-submit" type="submit">Register</button>
          </form>
          <p className="register-login">Already have an account? <Link to="/login">Login</Link></p>
        </section>
      </section>
    </main>
  );
};

export default Register;
