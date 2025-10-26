const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const db = require('../config/database');

// 创建订单
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const { items, deliveryAddress, phone, notes } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: '订单不能为空' });
    }

    if (!deliveryAddress || !phone) {
      return res.status(400).json({ error: '请提供配送地址和联系电话' });
    }

    await db.connect();

    // 计算总价
    let totalPrice = 0;
    for (const item of items) {
      totalPrice += item.price * item.quantity;
    }

    // 创建订单
    const orderResult = await db.run(
      'INSERT INTO orders (user_id, total_price, delivery_address, phone, notes, status) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, totalPrice, deliveryAddress, phone, notes || '', 'pending']
    );

    const orderId = orderResult.lastID;

    // 插入订单详情
    for (const item of items) {
      await db.run(
        'INSERT INTO order_items (order_id, dish_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.dishId, item.quantity, item.price]
      );
    }

    res.status(201).json({
      message: '订单创建成功',
      orderId,
      totalPrice
    });
  } catch (error) {
    console.error('创建订单错误:', error);
    res.status(500).json({ error: '创建订单失败' });
  }
});

// 获取用户订单列表
router.get('/my-orders', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    await db.connect();

    const orders = await db.all(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );

    // 获取每个订单的详细信息
    for (const order of orders) {
      const items = await db.all(`
        SELECT oi.*, d.name as dish_name, d.image_url
        FROM order_items oi
        JOIN dishes d ON oi.dish_id = d.id
        WHERE oi.order_id = ?
      `, [order.id]);
      order.items = items;
    }

    res.json(orders);
  } catch (error) {
    console.error('获取订单列表错误:', error);
    res.status(500).json({ error: '获取订单列表失败' });
  }
});

// 获取订单详情
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const orderId = req.params.id;

    await db.connect();

    const order = await db.get(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [orderId, userId]
    );

    if (!order) {
      return res.status(404).json({ error: '订单不存在' });
    }

    const items = await db.all(`
      SELECT oi.*, d.name as dish_name, d.image_url
      FROM order_items oi
      JOIN dishes d ON oi.dish_id = d.id
      WHERE oi.order_id = ?
    `, [orderId]);

    order.items = items;

    res.json(order);
  } catch (error) {
    console.error('获取订单详情错误:', error);
    res.status(500).json({ error: '获取订单详情失败' });
  }
});

// 取消订单
router.put('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const orderId = req.params.id;

    await db.connect();

    const order = await db.get(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [orderId, userId]
    );

    if (!order) {
      return res.status(404).json({ error: '订单不存在' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ error: '该订单无法取消' });
    }

    await db.run(
      'UPDATE orders SET status = ? WHERE id = ?',
      ['cancelled', orderId]
    );

    res.json({ message: '订单已取消' });
  } catch (error) {
    console.error('取消订单错误:', error);
    res.status(500).json({ error: '取消订单失败' });
  }
});

module.exports = router;
