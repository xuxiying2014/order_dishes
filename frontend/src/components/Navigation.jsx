import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navigation.css';

function Navigation({ user, onLogout }) {
  const location = useLocation();

  return (
    <nav className="navigation">
      <div className="container nav-container">
        <div className="nav-brand">
          <h2>🍽️ 云端点菜</h2>
        </div>
        <div className="nav-menu">
          <Link
            to="/"
            className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            菜单
          </Link>
          <Link
            to="/cart"
            className={`nav-link ${location.pathname === '/cart' ? 'active' : ''}`}
          >
            购物车
          </Link>
          <Link
            to="/orders"
            className={`nav-link ${location.pathname === '/orders' ? 'active' : ''}`}
          >
            我的订单
          </Link>
        </div>
        <div className="nav-user">
          <span className="user-name">👤 {user?.username}</span>
          <button className="btn-logout" onClick={onLogout}>
            退出
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;
