const config = require('./config'); // loads .env first
const express = require('express');
const cors = require('cors');
const db = require('./db'); // Import MySQL connection

const app = express();

// Middleware
app.use(cors({
  origin: config.FRONTEND_URLS,
  credentials: true
}));
app.use(express.json({ limit: '5mb' }));

// Health check (used by the hosting service)
app.get('/', (req, res) => res.json({ status: 'ok' }));

// Routes
const orderRoutes = require('./Routes/OrderRoutes');
app.use('/api/orders', orderRoutes);

app.use('/api/auth', require('./Routes/Auth'));

const productRoutes = require('./Routes/Product');
app.use('/api/products', productRoutes);

// ✅ Connect to MySQL and start server
(async () => {
  try {
    const conn = await db.getConnection(); // test the connection
    conn.release();
    console.log('MySQL Connected');
    app.listen(config.PORT, () => {
      console.log(`Server running on port ${config.PORT}`);
    });
  } catch (err) {
    console.error('MySQL Connection Error:', err);
    process.exit(1);
  }
})();

// 404 fallback
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});
