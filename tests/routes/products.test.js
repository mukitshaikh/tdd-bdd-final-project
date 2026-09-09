const request = require('supertest');
const express = require('express');
const productsRouter = require('../../src/routes/products');
const { Product } = require('../../src/models/product');
const { ProductFactory } = require('../factories');

const app = express();
app.use(express.json());
app.use('/products', productsRouter);

describe('Product Routes', () => {
  beforeEach(async () => {
    await Product.destroy({
      where: {},
      truncate: true,
      cascade: true,
      restartIdentity: true
    });
  });

  describe('POST /products', () => {
    test('should create a product', async () => {
      const product = ProductFactory.build();

      const response = await request(app)
        .post('/products')
        .send(product);

      expect(response.status).toBe(201);
      expect(response.headers.location).toBeDefined();
      expect(response.body.name).toBe(product.name);
      expect(response.body.description).toBe(product.description);
      expect(Number(response.body.price)).toBe(product.price);
      expect(response.body.available).toBe(product.available);
      expect(response.body.category).toBe(product.category);
      expect(response.body.id).toBeDefined();
    });

    test('should not create a product without required fields', async () => {
      const product = ProductFactory.build();
      delete product.name;

      const response = await request(app)
        .post('/products')
        .send(product);

      expect(response.status).toBe(400);
    });

    test('should not create a product with invalid category', async () => {
      const product = ProductFactory.build({
        category: 'INVALID_CATEGORY'
      });

      const response = await request(app)
        .post('/products')
        .send(product);

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Invalid category');
    });

    test('should return 400 when product creation fails', async () => {
      const originalCreate = Product.create;

      Product.create = jest.fn().mockRejectedValue(
        new Error('Database error')
      );

      const product = ProductFactory.build();

      const response = await request(app)
        .post('/products')
        .send(product);

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Database error');

      Product.create = originalCreate;
    });
  });

  describe('GET /products', () => {
    test('should list all products', async () => {
      await ProductFactory.createList(5);

      const response = await request(app)
        .get('/products');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(5);
    });

    test('should return an empty list when there are no products', async () => {
      const response = await request(app)
        .get('/products');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    test('should list products by name', async () => {
      await ProductFactory.createList(5);

      const products = await Product.findAll();
      const name = products[0].name;

      const response = await request(app)
        .get('/products')
        .query({ name });

      expect(response.status).toBe(200);

      response.body.forEach(product => {
        expect(product.name).toBe(name);
      });
    });

    test('should return an empty list when name does not match', async () => {
      await ProductFactory.createList(3);

      const response = await request(app)
        .get('/products')
        .query({ name: 'DoesNotExist' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    test('should list products by category', async () => {
      await ProductFactory.createList(5);

      const products = await Product.findAll();
      const category = products[0].category;

      const response = await request(app)
        .get('/products')
        .query({ category });

      expect(response.status).toBe(200);

      response.body.forEach(product => {
        expect(product.category).toBe(category);
      });
    });

    test('should list products by availability', async () => {
      await ProductFactory.createList(5, {
        available: true
      });

      const response = await request(app)
        .get('/products')
        .query({ available: 'true' });

      expect(response.status).toBe(200);

      response.body.forEach(product => {
        expect(product.available).toBe(true);
      });
    });

    test('should return 500 when listing products fails', async () => {
      const originalFindAll = Product.findAll;

      Product.findAll = jest.fn().mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .get('/products');

      expect(response.status).toBe(500);
      expect(response.body.message).toBe('Database error');

      Product.findAll = originalFindAll;
    });
  });

  describe('GET /products/:id', () => {
    test('should get a single product', async () => {
      const product = await ProductFactory.create();

      const response = await request(app)
        .get(`/products/${product.id}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(product.id);
      expect(response.body.name).toBe(product.name);
      expect(response.body.description).toBe(product.description);
    });

    test('should return 404 when product is not found', async () => {
      const response = await request(app)
        .get('/products/0');

      expect(response.status).toBe(404);
      expect(response.body.message).toContain('was not found');
    });

    test('should return 404 when retrieving a product fails', async () => {
      const originalFindByPk = Product.findByPk;

      Product.findByPk = jest.fn().mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .get('/products/1');

      expect(response.status).toBe(404);
      expect(response.body.message).toContain('was not found');

      Product.findByPk = originalFindByPk;
    });
  });

  describe('PUT /products/:id', () => {
    test('should update a product', async () => {
      const product = await ProductFactory.create();

      const response = await request(app)
        .put(`/products/${product.id}`)
        .send({
          name: product.name,
          description: 'Updated Product Description',
          price: product.price,
          available: product.available,
          category: product.category
        });

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(product.id);
      expect(response.body.name).toBe(product.name);
      expect(response.body.description).toBe('Updated Product Description');
    });

    test('should return 404 when updating a product that does not exist', async () => {
      const product = ProductFactory.build();

      const response = await request(app)
        .put('/products/0')
        .send(product);

      expect(response.status).toBe(404);
      expect(response.body.message).toContain('was not found');
    });

    test('should reject an invalid category', async () => {
      const product = await ProductFactory.create();

      const response = await request(app)
        .put(`/products/${product.id}`)
        .send({
          category: 'INVALID_CATEGORY'
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Invalid category');
    });

    test('should return 400 when updating a product fails', async () => {
      const originalFindByPk = Product.findByPk;

      Product.findByPk = jest.fn().mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .put('/products/1')
        .send({
          name: 'Updated Product'
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Database error');

      Product.findByPk = originalFindByPk;
    });
  });

  describe('DELETE /products/:id', () => {
    test('should delete a product', async () => {
      const product = await ProductFactory.create();

      const response = await request(app)
        .delete(`/products/${product.id}`);

      expect(response.status).toBe(204);

      const deletedProduct = await Product.findByPk(product.id);
      expect(deletedProduct).toBeNull();
    });

    test('should return 404 when deleting a product that does not exist', async () => {
      const response = await request(app)
        .delete('/products/0');

      expect(response.status).toBe(404);
      expect(response.body.message).toContain('was not found');
    });

    test('should return 404 when deleting a product fails', async () => {
      const originalFindByPk = Product.findByPk;

      Product.findByPk = jest.fn().mockRejectedValue(
        new Error('Database error')
      );

      const response = await request(app)
        .delete('/products/1');

      expect(response.status).toBe(404);
      expect(response.body.message).toContain('was not found');

      Product.findByPk = originalFindByPk;
    });
  });
});