import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartAPI, ordersAPI } from '../services/api';
import './Cart.css';

function Cart() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderForm, setOrderForm] = useState({
    deliveryAddress: '',
    phone: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchCart();
    loadUserInfo();
  }, []);

  const loadUserInfo = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setOrderForm({
      deliveryAddress: user.address || '',
      phone: user.phone || '',
      notes: ''
    });
  };

  const fetchCart = async () => {
    setLoading(true);
    try {
      const data = await cartAPI.get();
      setCartItems(data);
    } catch (error) {
      console.error('获取购物车失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = async (dishId, newQuantity) => {
    try {
      await cartAPI.update({ dishId, quantity: newQuantity });
      fetchCart();
    } catch (error) {
      console.error('更新数量失败:', error);
    }
  };

  const handleRemove = async (dishId) => {
    try {
      await cartAPI.remove(dishId);
      fetchCart();
      showMessage('已删除');
    } catch (error) {
      console.error('删除失败:', error);
    }
  };

  const handleClearCart = async () => {
    if (window.confirm('确定清空购物车吗？')) {
      try {
        await cartAPI.clear();
        fetchCart();
        showMessage('购物车已清空');
      } catch (error) {
        console.error('清空购物车失败:', error);
      }
    }
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const handleFormChange = (e) => {
    setOrderForm({
      ...orderForm,
      [e.target.name]: e.target.value
    });
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    
    if (!orderForm.deliveryAddress || !orderForm.phone) {
      showMessage('请填写配送地址和联系电话', true);
      return;
    }

    setSubmitting(true);

    try {
      const orderData = {
        items: cartItems,
        deliveryAddress: orderForm.deliveryAddress,
        phone: orderForm.phone,
        notes: orderForm.notes
      };

      const result = await ordersAPI.create(orderData);
      await cartAPI.clear();
      
      alert(`订单创建成功！订单号：${result.orderId}\n总金额：¥${result.totalPrice.toFixed(2)}`);
      navigate('/orders');
    } catch (error) {
      console.error('创建订单失败:', error);
      showMessage('创建订单失败，请重试', true);
    } finally {
      setSubmitting(false);
    }
  };

  const showMessage = (text, isError = false) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 3000);
  };

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return (
    <div className="cart">
      <div className="container">
        <div className="page-header">
          <h1>购物车</h1>
        </div>

        {message && (
          <div className={`message ${message.includes('失败') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <p>购物车是空的</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              去点餐
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item) => (
                <div key={item.dishId} className="cart-item">
                  <div className="item-info">
                    <h3>{item.dishName}</h3>
                    <p className="item-price">¥{item.price.toFixed(2)}</p>
                  </div>
                  <div className="item-actions">
                    <div className="quantity-control">
                      <button
                        onClick={() => handleQuantityChange(item.dishId, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.dishId, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="btn-remove"
                      onClick={() => handleRemove(item.dishId)}
                    >
                      删除
                    </button>
                  </div>
                  <div className="item-total">
                    ¥{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-actions">
                <button className="btn btn-secondary" onClick={handleClearCart}>
                  清空购物车
                </button>
              </div>
              <div className="cart-total">
                <span>总计：</span>
                <span className="total-price">¥{getTotalPrice().toFixed(2)}</span>
              </div>
              <button
                className="btn btn-primary btn-checkout"
                onClick={() => setShowCheckout(!showCheckout)}
              >
                {showCheckout ? '取消结算' : '去结算'}
              </button>
            </div>

            {showCheckout && (
              <div className="checkout-form">
                <h2>填写配送信息</h2>
                <form onSubmit={handleCheckout}>
                  <div className="form-group">
                    <label>配送地址 *</label>
                    <input
                      type="text"
                      name="deliveryAddress"
                      className="input"
                      value={orderForm.deliveryAddress}
                      onChange={handleFormChange}
                      placeholder="请输入配送地址"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>联系电话 *</label>
                    <input
                      type="tel"
                      name="phone"
                      className="input"
                      value={orderForm.phone}
                      onChange={handleFormChange}
                      placeholder="请输入联系电话"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>备注</label>
                    <textarea
                      name="notes"
                      className="input"
                      value={orderForm.notes}
                      onChange={handleFormChange}
                      placeholder="有什么需要告诉我们的吗？"
                      rows="3"
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary btn-block"
                    disabled={submitting}
                  >
                    {submitting ? '提交中...' : `确认下单 ¥${getTotalPrice().toFixed(2)}`}
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Cart;
