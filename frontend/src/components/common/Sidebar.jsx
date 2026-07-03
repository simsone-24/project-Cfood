import { NavLink, useNavigate } from 'react-router-dom';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import FeedbackOutlinedIcon from '@mui/icons-material/FeedbackOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    signOut();
    navigate('/');
  };

  const items = [
    { label: 'Dashboard', to: '/', icon: HomeOutlinedIcon, end: true },
    { label: 'Products', to: '/products', icon: Inventory2OutlinedIcon },
    { label: 'Categories', to: '/products#categories', icon: CategoryOutlinedIcon },
    { label: 'Cart', to: '/cart', icon: LocalMallOutlinedIcon },
    { label: 'Orders', to: '/orders', icon: ReceiptLongOutlinedIcon },
    { label: 'Purchase History', to: '/purchase-history', icon: BarChartOutlinedIcon },
    { label: 'Feedback', to: '/#feedback', icon: FeedbackOutlinedIcon },
    { label: 'Profile', to: '/profile', icon: PersonOutlineOutlinedIcon },
  ];

  return (
    <>
      <button type="button" className="customer-mobile-toggle" onClick={() => setMobileOpen(true)} aria-label="Open customer menu">
        <MenuRoundedIcon />
      </button>
      <aside className={`customer-sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`} aria-label="Customer navigation">
        <div className="customer-sidebar-brand">
          <div className="customer-avatar">{user?.firstName?.[0] || 'C'}</div>
          <div>
            <strong>SeaFresh</strong>
            <span>{user?.firstName || 'Customer'}</span>
          </div>
        </div>

        <button type="button" className="sidebar-collapse" onClick={() => setCollapsed((value) => !value)} aria-label="Collapse sidebar">
          <MenuRoundedIcon fontSize="small" />
        </button>

        <nav>
          {items.map((item) => {
            const Icon = item.icon;
            const isHash = item.to.includes('#');

            return isHash ? (
              <a key={item.label} href={item.to} onClick={() => setMobileOpen(false)} title={item.label}>
                <Icon fontSize="small" />
                <span>{item.label}</span>
              </a>
            ) : (
              <NavLink key={item.label} to={item.to} end={item.end} onClick={() => setMobileOpen(false)} title={item.label}>
                <Icon fontSize="small" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button type="button" className="sidebar-logout" onClick={handleLogout}>
          <LogoutOutlinedIcon fontSize="small" />
          <span>Logout</span>
        </button>
      </aside>
      <button type="button" className={`customer-sidebar-backdrop ${mobileOpen ? 'is-visible' : ''}`} onClick={() => setMobileOpen(false)} aria-label="Close customer menu" />
      <nav className="customer-bottom-nav" aria-label="Customer mobile navigation">
        <NavLink to="/" end><HomeOutlinedIcon fontSize="small" /><span>Dashboard</span></NavLink>
        <NavLink to="/cart"><LocalMallOutlinedIcon fontSize="small" /><span>Cart</span></NavLink>
        <NavLink to="/orders"><ReceiptLongOutlinedIcon fontSize="small" /><span>Orders</span></NavLink>
        <NavLink to="/purchase-history"><BarChartOutlinedIcon fontSize="small" /><span>History</span></NavLink>
        <NavLink to="/profile"><PersonOutlineOutlinedIcon fontSize="small" /><span>Profile</span></NavLink>
      </nav>
    </>
  );
};

export default Sidebar;
