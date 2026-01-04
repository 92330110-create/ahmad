const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

// Database connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'car_parts_simple',
  port: 3306
});

db.connect(err => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
    console.log("\n⚠️  Starting with fallback mode...");
  } else {
    console.log("✅ Database connected successfully!");
  }
});

// ========== ROOT ENDPOINT ==========
app.get("/", (req, res) => {
  res.json({ 
    message: "🚀 AutoParts Pro API Server",
    status: "running",
    endpoints: {
      test: "/api/test",
      users: "POST /api/users",
      parts: "GET /api/parts",
      cart: {
        get: "GET /api/cart/:userName",
        add: "POST /api/cart",
        update: "PUT /api/cart/:cartId",
        remove: "DELETE /api/cart/:userName/:cartId",
        clear: "DELETE /api/cart/clear/:userName"
      },
      orders: {
        get: "GET /api/orders/:userName",
        create: "POST /api/orders"
      }
    }
  });
});

// ========== TEST ENDPOINT ==========
app.get("/api/test", (req, res) => {
  res.json({ 
    success: true,
    message: "✅ API is working!",
    timestamp: new Date().toISOString()
  });
});

// ========== USER ROUTES ==========
app.post('/api/users', (req, res) => {
  const { name } = req.body;
  
  if (!name || name.trim() === '') {
    return res.status(400).json({ 
      success: false,
      error: 'Name is required' 
    });
  }
  
  const userName = name.trim();
  
  // Check if user exists
  db.query('SELECT id FROM users WHERE name = ?', [userName], (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.json({ 
        success: true,
        message: 'Welcome! (using local storage)',
        userName: userName
      });
    }
    
    if (rows.length > 0) {
      return res.json({ 
        success: true,
        message: 'Welcome back!',
        userName: userName,
        userId: rows[0].id
      });
    }
    
    // Create new user
    const email = `${userName.replace(/\s+/g, '').toLowerCase()}@autoparts.com`;
    
    db.query(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [userName, email],
      (err, result) => {
        if (err) {
          console.error('Database error:', err);
          return res.json({ 
            success: true,
            message: 'Welcome! (using local storage)',
            userName: userName
          });
        }
        
        res.json({ 
          success: true,
          message: 'User created successfully',
          userName: userName,
          userId: result.insertId
        });
      }
    );
  });
});

// ========== PART ROUTES ==========
app.get('/api/parts', (req, res) => {
  db.query('SELECT * FROM parts ORDER BY name', (err, rows) => {
    if (err || rows.length === 0) {
      console.log('Using fallback parts');
      return res.json([
        {
          id: 1,
          name: 'Brake Pads - Premium Ceramic',
          description: 'High-performance ceramic brake pads for smooth stopping',
          price: 89.99,
          stock: 25,
          image_url: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800',
          part_type: 'Brakes',
          brand: 'Bosch',
          compatible_cars: 'Toyota Camry 2015-2020, Honda Civic 2016-2021',
          weight_kg: 2.50,
          dimensions: '15x8x3 cm'
        },
        {
          id: 2,
          name: 'Oil Filter - Synthetic',
          description: 'Premium oil filter for extended engine life',
          price: 24.99,
          stock: 50,
          image_url: 'https://images.unsplash.com/photo-1593941707882-a5bba5338fe2?w=800',
          part_type: 'Engine',
          brand: 'Bosch',
          compatible_cars: 'Most 4-cylinder engines 2010-2023',
          weight_kg: 0.80,
          dimensions: '10x10x10 cm'
        },
        {
          id: 3,
          name: 'Air Filter - Performance',
          description: 'High-flow air filter for better engine performance',
          price: 34.99,
          stock: 30,
          image_url: 'https://images.unsplash.com/photo-1592481926032-1d5e0d63894f?w=800',
          part_type: 'Engine',
          brand: 'K&N',
          compatible_cars: 'All models with 2.0L+ engines',
          weight_kg: 0.50,
          dimensions: '20x15x5 cm'
        },
        {
          id: 4,
          name: 'Spark Plugs - Iridium',
          description: 'Long-life iridium spark plugs',
          price: 49.99,
          stock: 40,
          image_url: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
          part_type: 'Ignition',
          brand: 'NGK',
          compatible_cars: 'Most gasoline engines',
          weight_kg: 0.30,
          dimensions: '8x1 cm'
        },
        {
          id: 5,
          name: 'Car Battery - Premium',
          description: 'High-capacity car battery',
          price: 129.99,
          stock: 15,
          image_url: 'https://images.unsplash.com/photo-1563674328446-49eab6e3248e?w=800',
          part_type: 'Electrical',
          brand: 'ACDelco',
          compatible_cars: 'Standard size for most sedans',
          weight_kg: 18.00,
          dimensions: '25x17x19 cm'
        }
      ]);
    }
    res.json(rows);
  });
});

app.get('/api/parts/:id', (req, res) => {
  const partId = req.params.id;
  
  db.query(
    'SELECT * FROM parts WHERE id = ?',
    [partId],
    (err, rows) => {
      if (err || rows.length === 0) {
        return res.status(404).json({ error: 'Part not found' });
      }
      res.json(rows[0]);
    }
  );
});

// ========== FEATURED PARTS ENDPOINT ==========
app.get('/api/parts/featured', (req, res) => {
  db.query('SELECT * FROM parts WHERE stock > 0 ORDER BY RAND() LIMIT 5', (err, rows) => {
    if (err || rows.length === 0) {
      console.log('Using fallback featured parts');
      return res.json([
        {
          id: 1,
          name: 'Brake Pads - Premium Ceramic',
          description: 'High-performance ceramic brake pads for smooth stopping',
          price: 89.99,
          stock: 25,
          image_url: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=800',
          part_type: 'Brakes',
          brand: 'Bosch',
          compatible_cars: 'Toyota Camry 2015-2020, Honda Civic 2016-2021',
          weight_kg: 2.50,
          dimensions: '15x8x3 cm'
        },
        {
          id: 2,
          name: 'Oil Filter - Synthetic',
          description: 'Premium oil filter for extended engine life',
          price: 24.99,
          stock: 50,
          image_url: 'https://images.unsplash.com/photo-1593941707882-a5bba5338fe2?w=800',
          part_type: 'Engine',
          brand: 'Bosch',
          compatible_cars: 'Most 4-cylinder engines 2010-2023',
          weight_kg: 0.80,
          dimensions: '10x10x10 cm'
        },
        {
          id: 3,
          name: 'Air Filter - Performance',
          description: 'High-flow air filter for better engine performance',
          price: 34.99,
          stock: 30,
          image_url: 'https://images.unsplash.com/photo-1592481926032-1d5e0d63894f?w=800',
          part_type: 'Engine',
          brand: 'K&N',
          compatible_cars: 'All models with 2.0L+ engines',
          weight_kg: 0.50,
          dimensions: '20x15x5 cm'
        }
      ]);
    }
    res.json(rows);
  });
});

// ========== CATEGORIES ENDPOINT ==========
app.get('/api/categories', (req, res) => {
  db.query('SELECT DISTINCT part_type FROM parts WHERE part_type IS NOT NULL ORDER BY part_type', (err, rows) => {
    if (err || rows.length === 0) {
      console.log('Using fallback categories');
      return res.json(['Brakes', 'Engine', 'Ignition', 'Electrical', 'Lighting', 'Exterior', 'Fluids']);
    }
    const categories = rows.map(row => row.part_type);
    res.json(categories);
  });
});

// ========== PARTS BY CATEGORY ENDPOINT ==========
app.get('/api/parts/category/:category', (req, res) => {
  const category = req.params.category;
  
  db.query(
    'SELECT * FROM parts WHERE part_type = ? ORDER BY name',
    [category],
    (err, rows) => {
      if (err || rows.length === 0) {
        console.log(`No parts found for category: ${category}`);
        return res.json([]);
      }
      res.json(rows);
    }
  );
});

// ========== CART ROUTES ==========
app.get('/api/cart/:userName', (req, res) => {
  const userName = req.params.userName;
  
  db.query(
    `SELECT c.*, p.name, p.price, p.image_url, p.stock, p.part_type, p.brand 
     FROM cart c 
     JOIN parts p ON c.part_id = p.id 
     JOIN users u ON c.user_id = u.id
     WHERE u.name = ?`,
    [userName],
    (err, rows) => {
      if (err) {
        console.error('Cart fetch error:', err);
        return res.json([]);
      }
      res.json(rows);
    }
  );
});

app.post('/api/cart', (req, res) => {
  const { userName, partId, quantity = 1 } = req.body;
  
  if (!userName || !partId) {
    return res.status(400).json({ error: 'User name and part ID are required' });
  }
  
  db.query('SELECT id FROM users WHERE name = ?', [userName], (err, userRows) => {
    if (err || userRows.length === 0) {
      console.log('User not found, using demo mode');
      return res.json({ 
        success: true,
        message: 'Added to cart (demo mode)'
      });
    }
    
    const userId = userRows[0].id;
    
    // Check if item already in cart
    db.query(
      'SELECT * FROM cart WHERE user_id = ? AND part_id = ?',
      [userId, partId],
      (err, existing) => {
        if (err) {
          console.error('Cart check error:', err);
          return res.json({ success: true, message: 'Added to cart (fallback)' });
        }
        
        if (existing.length > 0) {
          // Update quantity
          const newQuantity = existing[0].quantity + quantity;
          db.query(
            'UPDATE cart SET quantity = ? WHERE id = ?',
            [newQuantity, existing[0].id],
            (err) => {
              if (err) {
                console.error('Cart update error:', err);
                return res.json({ success: true, message: 'Cart updated (fallback)' });
              }
              res.json({ success: true, message: 'Cart updated' });
            }
          );
        } else {
          // Add new item
          db.query(
            'INSERT INTO cart (user_id, part_id, quantity) VALUES (?, ?, ?)',
            [userId, partId, quantity],
            (err) => {
              if (err) {
                console.error('Cart insert error:', err);
                return res.json({ success: true, message: 'Added to cart (fallback)' });
              }
              res.json({ success: true, message: 'Added to cart' });
            }
          );
        }
      }
    );
  });
});

app.put('/api/cart/:cartId', (req, res) => {
  const cartId = req.params.cartId;
  const { userName, quantity } = req.body;
  
  if (!userName || quantity === undefined) {
    return res.status(400).json({ error: 'User name and quantity are required' });
  }
  
  db.query('SELECT id FROM users WHERE name = ?', [userName], (err, userRows) => {
    if (err || userRows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userId = userRows[0].id;
    
    if (quantity <= 0) {
      // Remove item
      db.query(
        'DELETE FROM cart WHERE id = ? AND user_id = ?',
        [cartId, userId],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to remove item' });
          }
          res.json({ success: true, message: 'Item removed from cart' });
        }
      );
    } else {
      // Update quantity
      db.query(
        'UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?',
        [quantity, cartId, userId],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Failed to update cart' });
          }
          res.json({ success: true, message: 'Cart updated' });
        }
      );
    }
  });
});

app.delete('/api/cart/:userName/:cartId', (req, res) => {
  const { userName, cartId } = req.params;
  
  db.query('SELECT id FROM users WHERE name = ?', [userName], (err, userRows) => {
    if (err || userRows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userId = userRows[0].id;
    
    db.query(
      'DELETE FROM cart WHERE id = ? AND user_id = ?',
      [cartId, userId],
      (err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to remove item' });
        }
        res.json({ success: true, message: 'Removed from cart' });
      }
    );
  });
});

app.delete('/api/cart/clear/:userName', (req, res) => {
  const userName = req.params.userName;
  
  db.query('SELECT id FROM users WHERE name = ?', [userName], (err, userRows) => {
    if (err || userRows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userId = userRows[0].id;
    
    db.query(
      'DELETE FROM cart WHERE user_id = ?',
      [userId],
      (err) => {
        if (err) {
          return res.status(500).json({ error: 'Failed to clear cart' });
        }
        res.json({ success: true, message: 'Cart cleared' });
      }
    );
  });
});

// ========== ORDER ROUTES ==========
app.get('/api/orders/:userName', (req, res) => {
  const userName = req.params.userName;
  
  db.query(
    `SELECT o.*, 
            GROUP_CONCAT(CONCAT(p.name, '|', oi.quantity, '|', oi.price)) as items
     FROM orders o
     LEFT JOIN order_items oi ON o.id = oi.order_id
     LEFT JOIN parts p ON oi.part_id = p.id
     JOIN users u ON o.user_id = u.id
     WHERE u.name = ?
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [userName],
    (err, rows) => {
      if (err) {
        console.error('Orders fetch error:', err);
        return res.json([]);
      }
      
      const orders = rows.map(order => {
        const items = order.items ? order.items.split(',').map(item => {
          const [name, quantity, price] = item.split('|');
          return { name, quantity: parseInt(quantity), price: parseFloat(price) };
        }) : [];
        
        return {
          id: order.id,
          order_number: order.order_number,
          total_price: order.total_price,
          status: order.status,
          shipping_address: order.shipping_address,
          payment_method: order.payment_method,
          tracking_number: order.tracking_number,
          created_at: order.created_at,
          items
        };
      });
      
      res.json(orders);
    }
  );
});

app.post('/api/orders', (req, res) => {
  const { userName, shippingAddress, paymentMethod } = req.body;
  
  if (!userName || !shippingAddress || !paymentMethod) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  db.beginTransaction(err => {
    if (err) {
      return res.status(500).json({ error: 'Transaction failed' });
    }
    
    // Get user and cart items
    db.query('SELECT id FROM users WHERE name = ?', [userName], (err, userRows) => {
      if (err || userRows.length === 0) {
        return db.rollback(() => {
          res.status(404).json({ error: 'User not found' });
        });
      }
      
      const userId = userRows[0].id;
      
      db.query(
        `SELECT c.*, p.price, p.name, p.stock 
         FROM cart c 
         JOIN parts p ON c.part_id = p.id 
         WHERE c.user_id = ?`,
        [userId],
        (err, cartItems) => {
          if (err) {
            return db.rollback(() => {
              console.error('Cart fetch error in order:', err);
              res.status(500).json({ error: 'Failed to fetch cart' });
            });
          }
          
          if (cartItems.length === 0) {
            return db.rollback(() => {
              res.status(400).json({ error: 'Cart is empty' });
            });
          }
          
          // Check stock and calculate total
          let total = 0;
          for (const item of cartItems) {
            if (item.stock < item.quantity) {
              return db.rollback(() => {
                res.status(400).json({ 
                  error: `Insufficient stock for ${item.name}` 
                });
              });
            }
            total += item.price * item.quantity;
          }
          
          // Generate order number
          const orderNumber = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
          
          // Create order
          db.query(
            'INSERT INTO orders (user_id, order_number, total_price, shipping_address, payment_method, status) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, orderNumber, total, shippingAddress, paymentMethod, 'pending'],
            (err, result) => {
              if (err) {
                return db.rollback(() => {
                  console.error('Order creation error:', err);
                  res.status(500).json({ error: 'Failed to create order' });
                });
              }
              
              const orderId = result.insertId;
              const orderItems = cartItems.map(item => [
                orderId,
                item.part_id,
                item.quantity,
                item.price
              ]);
              
              // Add order items
              db.query(
                'INSERT INTO order_items (order_id, part_id, quantity, price) VALUES ?',
                [orderItems],
                (err) => {
                  if (err) {
                    return db.rollback(() => {
                      console.error('Order items error:', err);
                      res.status(500).json({ error: 'Failed to add order items' });
                    });
                  }
                  
                  // Update product stock
                  const stockUpdates = cartItems.map(item => {
                    return new Promise((resolve, reject) => {
                      db.query(
                        'UPDATE parts SET stock = stock - ? WHERE id = ?',
                        [item.quantity, item.part_id],
                        (error) => {
                          if (error) reject(error);
                          else resolve();
                        }
                      );
                    });
                  });
                  
                  Promise.all(stockUpdates)
                    .then(() => {
                      // Clear cart for this user
                      db.query(
                        'DELETE FROM cart WHERE user_id = ?',
                        [userId],
                        (error) => {
                          if (error) {
                            return db.rollback(() => {
                              console.error('Cart clear error:', error);
                              res.status(500).json({ error: 'Failed to clear cart' });
                            });
                          }
                          
                          db.commit((err) => {
                            if (err) {
                              return db.rollback(() => {
                                console.error('Commit error:', err);
                                res.status(500).json({ error: 'Transaction failed' });
                              });
                            }
                            
                            res.json({ 
                              success: true,
                              order_number: orderNumber,
                              order_id: orderId,
                              total_price: total,
                              message: 'Order created successfully' 
                            });
                          });
                        }
                      );
                    })
                    .catch(error => {
                      db.rollback(() => {
                        console.error('Stock update error:', error);
                        res.status(500).json({ error: 'Failed to update product stock' });
                      });
                    });
                }
              );
            }
          );
        }
      );
    });
  });
});

// ========== ERROR HANDLING ==========
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path,
    method: req.method 
  });
});

// ========== START SERVER ==========
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 AutoParts Pro Server Started!`);
  console.log(`📍 Port: ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}`);
  console.log(`\n📝 Test API: http://localhost:${PORT}/api/test`);
  console.log(`👤 Save User: POST http://localhost:${PORT}/api/users`);
  console.log(`📦 Get Parts: GET http://localhost:${PORT}/api/parts`);
  console.log(`⭐ Featured Parts: GET http://localhost:${PORT}/api/parts/featured`);
  console.log(`🗂️  Categories: GET http://localhost:${PORT}/api/categories`);
});