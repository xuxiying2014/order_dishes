const express = require('express');
const router = express.Router();
const db = require('../config/database');

// 获取所有菜品
router.get('/', async (req, res) => {
  try {
    await db.connect();
    
    const { category, available } = req.query;
    let sql = 'SELECT * FROM dishes WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (available !== undefined) {
      sql += ' AND available = ?';
      params.push(available === 'true' ? 1 : 0);
    }

    sql += ' ORDER BY category, id';

    const dishes = await db.all(sql, params);
    res.json(dishes);
  } catch (error) {
    console.error('获取菜品错误:', error);
    res.status(500).json({ error: '获取菜品失败' });
  }
});

// 获取单个菜品详情
router.get('/:id', async (req, res) => {
  try {
    await db.connect();
    const dish = await db.get('SELECT * FROM dishes WHERE id = ?', [req.params.id]);
    
    if (!dish) {
      return res.status(404).json({ error: '菜品不存在' });
    }

    res.json(dish);
  } catch (error) {
    console.error('获取菜品详情错误:', error);
    res.status(500).json({ error: '获取菜品详情失败' });
  }
});

// 获取所有菜品分类
router.get('/categories/list', async (req, res) => {
  try {
    await db.connect();
    const categories = await db.all(
      'SELECT DISTINCT category FROM dishes WHERE available = 1 ORDER BY category'
    );
    res.json(categories.map(c => c.category));
  } catch (error) {
    console.error('获取分类错误:', error);
    res.status(500).json({ error: '获取分类失败' });
  }
});

module.exports = router;
