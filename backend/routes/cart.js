const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

// 购物车数据（内存存储，生产环境应使用数据库或Redis）
const carts = {};

// 获取购物车
router.get('/', authMiddleware, (req, res) => {
  const userId = req.userId;
  const cart = carts[userId] || [];
  res.json(cart);
});

// 添加商品到购物车
router.post('/add', authMiddleware, (req, res) => {
  try {
    const userId = req.userId;
    const { dishId, dishName, price, quantity } = req.body;

    if (!dishId || !dishName || !price || !quantity) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    if (!carts[userId]) {
      carts[userId] = [];
    }

    const existingItem = carts[userId].find(item => item.dishId === dishId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      carts[userId].push({
        dishId,
        dishName,
        price,
        quantity
      });
    }

    res.json({ message: '添加成功', cart: carts[userId] });
  } catch (error) {
    console.error('添加购物车错误:', error);
    res.status(500).json({ error: '添加购物车失败' });
  }
});

// 更新购物车商品数量
router.put('/update', authMiddleware, (req, res) => {
  try {
    const userId = req.userId;
    const { dishId, quantity } = req.body;

    if (!carts[userId]) {
      return res.status(404).json({ error: '购物车为空' });
    }

    const item = carts[userId].find(item => item.dishId === dishId);

    if (!item) {
      return res.status(404).json({ error: '商品不存在' });
    }

    if (quantity <= 0) {
      carts[userId] = carts[userId].filter(item => item.dishId !== dishId);
    } else {
      item.quantity = quantity;
    }

    res.json({ message: '更新成功', cart: carts[userId] });
  } catch (error) {
    console.error('更新购物车错误:', error);
    res.status(500).json({ error: '更新购物车失败' });
  }
});

// 删除购物车商品
router.delete('/remove/:dishId', authMiddleware, (req, res) => {
  try {
    const userId = req.userId;
    const dishId = parseInt(req.params.dishId);

    if (!carts[userId]) {
      return res.status(404).json({ error: '购物车为空' });
    }

    carts[userId] = carts[userId].filter(item => item.dishId !== dishId);

    res.json({ message: '删除成功', cart: carts[userId] });
  } catch (error) {
    console.error('删除购物车商品错误:', error);
    res.status(500).json({ error: '删除失败' });
  }
});

// 清空购物车
router.delete('/clear', authMiddleware, (req, res) => {
  try {
    const userId = req.userId;
    carts[userId] = [];
    res.json({ message: '购物车已清空' });
  } catch (error) {
    console.error('清空购物车错误:', error);
    res.status(500).json({ error: '清空购物车失败' });
  }
});

module.exports = router;
