import { Link, NavLink, useNavigate } from 'react-router-dom';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import StyleOutlinedIcon from '@mui/icons-material/StyleOutlined';
import { useState } from 'react';

const Header = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleSearch = (event) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('q')?.trim();
    navigate(value ? `/products?search=${encodeURIComponent(value)}` : '/products');
    setOpen(false);
  };

  const goToLogin = () => {
    navigate('/login', { state: { message: 'Please login or register to continue.' } });
    setOpen(false);
  };

  return (
    <header className="app-header guest-header">
      <div className="brand">
        <Link to="/">SeaFresh</Link>
      </div>

      <form className="header-search" onSubmit={handleSearch}>
        <SearchOutlinedIcon fontSize="small" />
        <input name="q" type="search" placeholder="Search seafood, category, offers" />
      </form>

      <button type="button" className="mobile-menu-btn" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
        <MenuRoundedIcon />
      </button>

      <nav className={open ? 'is-open' : ''}>
        <NavLink to="/" onClick={() => setOpen(false)}><HomeOutlinedIcon fontSize="small" /><span>Home</span></NavLink>
        <NavLink to="/products" onClick={() => setOpen(false)}><CategoryOutlinedIcon fontSize="small" /><span>Products</span></NavLink>
        <a href="#offers" onClick={() => setOpen(false)}><StyleOutlinedIcon fontSize="small" /><span>Offers</span></a>
        <button type="button" className="nav-icon-btn" onClick={goToLogin} aria-label="Cart" title="Cart"><LocalMallOutlinedIcon fontSize="small" /></button>
        <button type="button" className="nav-icon-btn" onClick={goToLogin} aria-label="Wishlist" title="Wishlist"><FavoriteBorderOutlinedIcon fontSize="small" /></button>
        <Link to="/login" onClick={() => setOpen(false)}>Login</Link>
        <Link to="/register" className="header-cta" onClick={() => setOpen(false)}>Register</Link>
      </nav>
    </header>
  );
};

export default Header;
