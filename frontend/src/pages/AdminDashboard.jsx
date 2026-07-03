import { useEffect, useState } from 'react';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    orders: 0,
    products: 0,
    users: 0,
    deliveredOrders: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadStats = async () => {
      try {
        const [ordersResponse, productsResponse, usersResponse] = await Promise.all([
          api.get('/admin/orders'),
          api.get('/admin/products'),
          api.get('/admin/users'),
        ]);

        if (!mounted) {
          return;
        }

        const orders = ordersResponse.data.orders || [];
        const activeOrders = orders.filter((order) => !['delivered', 'cancelled'].includes(order.status));
        const deliveredOrders = orders.filter((order) => order.status === 'delivered');

        setStats({
          orders: activeOrders.length,
          products: productsResponse.data.products?.length || 0,
          users: usersResponse.data.users?.length || 0,
          deliveredOrders: deliveredOrders.length,
        });
      } catch (error) {
        if (mounted) {
          setStats({ orders: 0, products: 0, users: 0, deliveredOrders: 0 });
        }
      } finally {
        if (mounted) {
          setLoadingStats(false);
        }
      }
    };

    loadStats();

    return () => {
      mounted = false;
    };
  }, []);

  const statCards = [
    {
      label: 'Total Orders',
      count: stats.orders,
      icon: LocalMallOutlinedIcon,
      tone: 'blue',
    },
    {
      label: 'Total Products',
      count: stats.products,
      icon: StorefrontOutlinedIcon,
      tone: 'green',
    },
    {
      label: 'Total Users',
      count: stats.users,
      icon: PeopleAltOutlinedIcon,
      tone: 'orange',
    },
    {
      label: 'Delivered Orders',
      count: stats.deliveredOrders,
      icon: CheckCircleOutlineIcon,
      tone: 'teal',
    },
  ];

  return (
    <>
      <section className="admin-page-heading">
        <div>
          <p>Welcome back, {user?.firstName || 'Admin'}</p>
          <h1>Dashboard</h1>
        </div>
      </section>

      <section className="admin-stats-grid" aria-label="Dashboard statistics">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <article key={card.label} className={`admin-stat-card ${card.tone}`}>
              <div className="admin-stat-icon">
                <Icon />
              </div>
              <div>
                <span>{card.label}</span>
                <strong>{loadingStats ? '...' : card.count}</strong>
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
};

export default AdminDashboard;
