import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import './Orders.css';

function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await ordersAPI.getMyOrders();
      setOrders(data);
    } catch (error) {
      console.error('获取订单失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (window.confirm('确定要取消这个订单吗？')) {
      try {
        await ordersAPI.cancel(orderId);
        showMessage('订单已取消');
        fetchOrders();
      } catch (error) {
        console.error('取消订单失败:', error);
        showMessage(error.response?.data?.error || '取消订单失败', true);
      }
    }
  };

  const showMessage = (text, isError = false) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 3000);
  };

  const getStatusText = (status) => {
    const statusMap = {
      pending: '待处理',
      processing: '处理中',
      completed: '已完成',
      cancelled: '已取消'
    };
    return statusMap[status] || status;
  };

  const getStatusClass = (status) => {
    const classMap = {
      pending: 'status-pending',
      processing: 'status-processing',
      completed: 'status-completed',
      cancelled: 'status-cancelled'
    };
    return classMap[status] || '';
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return (
    <div className="orders">
      <div className="container">
        <div className="page-header">
          <h1>我的订单</h1>
        </div>

        {message && (
          <div className={`message ${message.includes('失败') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="empty-orders">
            <p>暂无订单</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              去点餐
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <span className="order-id">订单号：{order.id}</span>
                    <span className="order-date">
                      {new Date(order.created_at).toLocaleString('zh-CN')}
                    </span>
                  </div>
                  <span className={`order-status ${getStatusClass(order.status)}`}>
                    {getStatusText(order.status)}
                  </span>
                </div>

                <div className="order-items">
                  {order.items.map((item, index) => (
                    <div key={index} className="order-item">
                      <span className="item-name">{item.dish_name}</span>
                      <span className="item-quantity">x{item.quantity}</span>
                      <span className="item-price">¥{item.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="order-details">
                  <p><strong>配送地址：</strong>{order.delivery_address}</p>
                  <p><strong>联系电话：</strong>{order.phone}</p>
                  {order.notes && <p><strong>备注：</strong>{order.notes}</p>}
                </div>

                <div className="order-footer">
                  <div className="order-total">
                    <span>总计：</span>
                    <span className="total-price">¥{order.total_price.toFixed(2)}</span>
                  </div>
                  <div className="order-actions">
                    <button
                      className="btn btn-secondary"
                      onClick={() => navigate(`/orders/${order.id}`)}
                    >
                      查看详情
                    </button>
                    {order.status === 'pending' && (
                      <button
                        className="btn btn-cancel"
                        onClick={() => handleCancelOrder(order.id)}
                      >
                        取消订单
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
