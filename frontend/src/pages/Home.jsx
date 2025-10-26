import React, { useState, useEffect } from 'react';
import { dishesAPI, cartAPI } from '../services/api';
import './Home.css';

function Home() {
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchCategories();
    fetchDishes();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await dishesAPI.getCategories();
      setCategories(['全部', ...data]);
    } catch (error) {
      console.error('获取分类失败:', error);
    }
  };

  const fetchDishes = async (category = '') => {
    setLoading(true);
    try {
      const params = category && category !== '全部' ? { category, available: true } : { available: true };
      const data = await dishesAPI.getAll(params);
      setDishes(data);
    } catch (error) {
      console.error('获取菜品失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    fetchDishes(category);
  };

  const handleAddToCart = async (dish) => {
    try {
      await cartAPI.add({
        dishId: dish.id,
        dishName: dish.name,
        price: dish.price,
        quantity: 1
      });
      showMessage('已添加到购物车');
    } catch (error) {
      console.error('添加到购物车失败:', error);
      showMessage('添加失败，请重试', true);
    }
  };

  const showMessage = (text, isError = false) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <div className="home">
      <div className="container">
        <div className="page-header">
          <h1>精选菜品</h1>
          <p>选择您喜欢的美食，支持远程下单配送</p>
        </div>

        {message && (
          <div className={`message ${message.includes('失败') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        <div className="categories">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category || (!selectedCategory && category === '全部') ? 'active' : ''}`}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading">加载中...</div>
        ) : (
          <div className="dishes-grid">
            {dishes.map((dish) => (
              <div key={dish.id} className="dish-card">
                <div className="dish-image">
                  <div className="placeholder-image">🍜</div>
                </div>
                <div className="dish-info">
                  <h3 className="dish-name">{dish.name}</h3>
                  <p className="dish-description">{dish.description}</p>
                  <div className="dish-footer">
                    <span className="dish-price">¥{dish.price.toFixed(2)}</span>
                    <button
                      className="btn btn-primary btn-add"
                      onClick={() => handleAddToCart(dish)}
                    >
                      加入购物车
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && dishes.length === 0 && (
          <div className="empty-state">
            <p>暂无菜品</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
