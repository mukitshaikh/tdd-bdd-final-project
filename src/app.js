const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const { initializeDatabase } = require('./database/connection');
const productRoutes = require('./routes/products');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

/**
 * Serve frontend static files
 */
app.use(express.static(path.join(__dirname, '../service/static')));

/**
 * Health check
 */
app.get('/health', (req, res) => {
  res.status(200).json({ message: 'OK' });
});

/**
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../service/static/index.html'));
});

/**
 * Product routes
 */
app.use('/products', productRoutes);

/**
 * Start server when executed directly
 */
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      const port = process.env.PORT || 3000;

      app.listen(port, () => {
        console.log(`Server running on port ${port}`);
      });
    })
    .catch(error => {
      console.error('Failed to start application:', error);
      process.exit(1);
    });
}

module.exports = app;
