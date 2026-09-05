const express = require('express');
const { Product, Category } = require('../models/product');

const router = express.Router();

/**
 * POST /products
 * Create a new product
 */
router.post('/', async (req, res) => {
  try {
    const { name, description, price, available, category } = req.body;

    if (
      name === undefined ||
      description === undefined ||
      price === undefined ||
      available === undefined ||
      category === undefined
    ) {
      return res.status(400).json({
        message: 'Missing required product fields'
      });
    }

    if (!Object.values(Category).includes(category)) {
      return res.status(400).json({
        message: 'Invalid category'
      });
    }

    const product = await Product.create({
      name,
      description,
      price,
      available,
      category
    });

    res.status(201)
      .location(`/products/${product.id}`)
      .json(product.serialize());
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

/**
 * GET /products
 * List all products, optionally filtered
 */
router.get('/', async (req, res) => {
  try {
    const { name, category, available } = req.query;

    let products;

    if (name !== undefined) {
      products = await Product.findByName(name);
    } else if (category !== undefined) {
      products = await Product.findByCategory(category);
    } else if (available !== undefined) {
      const availableValue = available === 'true';
      products = await Product.findByAvailability(availableValue);
    } else {
      products = await Product.findAll();
    }

    res.status(200).json(products.map(product => product.serialize()));
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

/**
 * GET /products/:id
 * Get a single product
 */
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: `Product with id '${req.params.id}' was not found`
      });
    }

    res.status(200).json(product.serialize());
  } catch (error) {
    res.status(404).json({
      message: `Product with id '${req.params.id}' was not found`
    });
  }
});

/**
 * PUT /products/:id
 * Update a product
 */
router.put('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: `Product with id '${req.params.id}' was not found`
      });
    }

    const { name, description, price, available, category } = req.body;

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (available !== undefined) product.available = available;
    if (category !== undefined) {
      if (!Object.values(Category).includes(category)) {
        return res.status(400).json({
          message: 'Invalid category'
        });
      }
      product.category = category;
    }

    await product.save();

    res.status(200).json(product.serialize());
  } catch (error) {
    res.status(400).json({
      message: error.message
    });
  }
});

/**
 * DELETE /products/:id
 * Delete a product
 */
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: `Product with id '${req.params.id}' was not found`
      });
    }

    await product.destroy();

    res.status(204).send();
  } catch (error) {
    res.status(404).json({
      message: `Product with id '${req.params.id}' was not found`
    });
  }
});

module.exports = router;
