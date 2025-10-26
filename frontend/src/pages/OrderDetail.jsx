import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import './OrderDetail.css';

function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetail();
  }, [id]);

  const fetchOrderDetail = async () => {
    setLoading(true);
    try {
      const data = await ordersAPI.getById(id);
      setOrder(data);
    } catch (error) {
      console.error('获取订单详情失败:', error);
      alert('订单不存在或已被删除');
      navigate('/orders');
    } finally {
      setLoading(false);
    }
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

  if (!order) {
    return null;
  }

  return (
    <div className="order-detail">
      <div className="container">
        <div className="page-header">
          <button className="btn-back" onClick={() => navigate('/orders')}>
            ← 返回订单列表
          </button>
          <h1>订单详情</h1>
        </div>

        <div className="detail-card">
          <div className="detail-section">
            <div className="section-header">
              <h2>订单信息</h2>
              <span className={`order-status ${getStatusClass(order.status)}`}>
                {getStatusText(order.status)}
              </span>
            </div>
            <div className="info-grid">
              <div className="info-item">
                <label>订单号：</label>
                <span>{order.id}</span>
              </div>
              <div className="info-item">
                <label>下单时间：</label>
                <span>{new Date(order.created_at).toLocaleString('zh-CN')}</span>
              </div>
              <div className="info-item">
                <label>配送地址：</label>
                <span>{order.delivery_address}</span>
              </div>
              <div className="info-item">
                <label>联系电话：</label>
                <span>{order.phone}</span>
              </div>
              {order.notes && (
                <div className="info-item full-width">
                  <label>备注：</label>
                  <span>{order.notes}</span>
                </div>
              )}
            </div>
          </div>

          <div className="detail-section">
            <h2>菜品明细</h2>
            <div className="items-table">
              <div className="table-header">
                <span>菜品名称</span>
                <span>单价</span>
                <span>数量</span>
                <span>小计</span>
              </div>
              {order.items.map((item, index) => (
                <div key={index} className="table-row">
                  <span className="item-name">{item.dish_name}</span>
                  <span>¥{item.price.toFixed(2)}</span>
                  <span>x{item.quantity}</span>
                  <span className="item-subtotal">
                    ¥{(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="detail-section total-section">
            <div className="total-row">
              <span className="total-label">订单总计：</span>
              <span className="total-amount">¥{order.total_price.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderDetail;
