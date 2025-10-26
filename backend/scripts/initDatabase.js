const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const dbPath = process.env.DB_PATH || './database/orders.db';
const dbDir = path.dirname(dbPath);

// 确保数据库目录存在
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

db.serialize(async () => {
  // 创建用户表
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      phone TEXT,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建菜品表
  db.run(`
    CREATE TABLE IF NOT EXISTS dishes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      category TEXT,
      image_url TEXT,
      available INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建订单表
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      total_price REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      delivery_address TEXT,
      phone TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // 创建订单详情表
  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      dish_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders (id),
      FOREIGN KEY (dish_id) REFERENCES dishes (id)
    )
  `);

  // 插入示例菜品数据
  const sampleDishes = [
    { name: '宫保鸡丁', description: '经典川菜，香辣可口', price: 38.00, category: '热菜', image_url: '/images/gongbao.jpg' },
    { name: '鱼香肉丝', description: '色香味俱全的家常菜', price: 32.00, category: '热菜', image_url: '/images/yuxiang.jpg' },
    { name: '麻婆豆腐', description: '麻辣鲜香，下饭佳品', price: 28.00, category: '热菜', image_url: '/images/mapo.jpg' },
    { name: '糖醋里脊', description: '酸甜可口，老少皆宜', price: 42.00, category: '热菜', image_url: '/images/tangcu.jpg' },
    { name: '清蒸鲈鱼', description: '新鲜鲈鱼，营养健康', price: 68.00, category: '海鲜', image_url: '/images/luyu.jpg' },
    { name: '西红柿鸡蛋汤', description: '家常汤品，营养丰富', price: 18.00, category: '汤品', image_url: '/images/xihongshi.jpg' },
    { name: '酸辣土豆丝', description: '清爽开胃', price: 22.00, category: '凉菜', image_url: '/images/tudousi.jpg' },
    { name: '干煸四季豆', description: '外焦里嫩，干香味浓', price: 30.00, category: '热菜', image_url: '/images/sijidou.jpg' },
    { name: '红烧肉', description: '肥而不腻，入口即化', price: 58.00, category: '热菜', image_url: '/images/hongshao.jpg' },
    { name: '炒时蔬', description: '新鲜时令蔬菜', price: 25.00, category: '素菜', image_url: '/images/shishu.jpg' }
  ];

  const checkDishes = () => {
    return new Promise((resolve) => {
      db.get('SELECT COUNT(*) as count FROM dishes', (err, row) => {
        if (!err && row.count === 0) {
          const stmt = db.prepare('INSERT INTO dishes (name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?)');
          sampleDishes.forEach(dish => {
            stmt.run(dish.name, dish.description, dish.price, dish.category, dish.image_url);
          });
          stmt.finalize(() => {
            console.log('示例菜品数据已插入');
            resolve();
          });
        } else {
          console.log('菜品数据已存在，跳过插入');
          resolve();
        }
      });
    });
  };

  // 插入测试用户
  const createTestUser = async () => {
    const hashedPassword = await bcrypt.hash('123456', 10);
    db.get('SELECT COUNT(*) as count FROM users WHERE username = ?', ['testuser'], (err, row) => {
      if (!err && row.count === 0) {
        db.run(
          'INSERT INTO users (username, password, phone, address) VALUES (?, ?, ?, ?)',
          ['testuser', hashedPassword, '13800138000', '测试地址123号'],
          () => {
            console.log('测试用户已创建: username=testuser, password=123456');
          }
        );
      }
    });
  };

  await checkDishes();
  await createTestUser();

  console.log('数据库初始化完成！');
});

db.close();
