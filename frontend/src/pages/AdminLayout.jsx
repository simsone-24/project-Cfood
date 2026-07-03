import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import DashboardIcon from '@mui/icons-material/Dashboard';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import StyleOutlinedIcon from '@mui/icons-material/StyleOutlined';
import { useAuth } from '../context/AuthContext';
import './AdminDashboard.css';

const sidebarItems = [
  { label: 'Dashboard', to: '/admin', icon: DashboardIcon, end: true, tone: 'sky' },
  { label: 'Orders', to: '/admin/orders', icon: LocalMallOutlinedIcon, tone: 'violet' },
  { label: 'Products', to: '/admin/products', icon: Inventory2OutlinedIcon, tone: 'emerald' },
  { label: 'Categories', to: '/admin/product-categories', icon: CategoryOutlinedIcon, tone: 'cyan' },
  { label: 'Users', to: '/admin/users', icon: PeopleAltOutlinedIcon, tone: 'amber' },
  { label: 'Offers', to: '/admin/offers', icon: StyleOutlinedIcon, tone: 'rose' },
  { label: 'Settings', to: '/admin/settings', icon: SettingsOutlinedIcon, tone: 'slate' },
];

const AdminLayout = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  return (
    <div className={`admin-dashboard ${sidebarOpen ? 'sidebar-open' : 'sidebar-collapsed'}`}>
      <button
        type="button"
        className="admin-menu-toggle"
        onClick={() => setSidebarOpen((open) => !open)}
        aria-label="Toggle admin sidebar"
      >
        <MenuRoundedIcon fontSize="small" />
      </button>

      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="admin-sidebar-brand">
          <div className="admin-brand-mark">S</div>
          <div>
            <span>ShopHub</span>
            <small>Admin Panel</small>
          </div>
        </div>

        <nav className="admin-sidebar-nav" aria-label="Admin navigation">
          {sidebarItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                data-tooltip={item.label}
                aria-label={item.label}
                className={({ isActive }) => `admin-nav-link ${item.tone} ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon fontSize="small" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button type="button" className="admin-nav-link admin-logout" data-tooltip="Logout" aria-label="Logout" onClick={handleLogout}>
          <LogoutOutlinedIcon fontSize="small" />
          <span>Logout</span>
        </button>
      </aside>

      <button
        type="button"
        className={`admin-sidebar-backdrop ${sidebarOpen ? 'is-visible' : ''}`}
        onClick={() => setSidebarOpen(false)}
        aria-label="Close admin sidebar"
      />

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
