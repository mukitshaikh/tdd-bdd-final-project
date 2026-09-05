const { Product, Category } = require('../../src/models/product');
const { ProductFactory } = require('../factories');

describe('Product Model', () => {
  describe('Product Creation', () => {
    test('should create a product', async () => {
      const product = await ProductFactory.create();

      expect(product).toBeDefined();
      expect(product.id).toBeDefined();
      expect(product.name).toBeDefined();
      expect(product.description).toBeDefined();
      expect(product.price).toBeDefined();
      expect(product.available).toBeDefined();
      expect(product.category).toBeDefined();
    });

    test('should create a product with default available true', async () => {
      const product = await ProductFactory.create({
        available: undefined
      });

      expect(product.available).toBe(true);
    });

    test('should create a product with default category UNKNOWN', async () => {
      const product = await ProductFactory.create({
        category: undefined
      });

      expect(product.category).toBe(Category.UNKNOWN);
    });
  });

  describe('Product Serialization', () => {
    test('should serialize a product', async () => {
      const product = await ProductFactory.create({
        name: 'Hat',
        description: 'A nice hat',
        price: 25.50,
        available: true,
        category: Category.CLOTHS
      });

      const serialized = product.serialize();

      expect(serialized).toEqual({
        id: product.id,
        name: 'Hat',
        description: 'A nice hat',
        price: 25.5,
        available: true,
        category: Category.CLOTHS
      });
    });
  });

  describe('Product Find Methods', () => {
    test('should find products by name', async () => {
      await ProductFactory.create({ name: 'Hat' });
      await ProductFactory.create({ name: 'Hat' });
      await ProductFactory.create({ name: 'Shirt' });

      const products = await Product.findByName('Hat');

      expect(products).toHaveLength(2);
      expect(products.every(p => p.name === 'Hat')).toBe(true);
    });

    test('should find products by availability', async () => {
      await ProductFactory.create({ available: true });
      await ProductFactory.create({ available: true });
      await ProductFactory.create({ available: false });

      const products = await Product.findByAvailability(true);

      expect(products).toHaveLength(2);
      expect(products.every(p => p.available === true)).toBe(true);
    });

    test('should find products by category', async () => {
      await ProductFactory.create({ category: Category.FOOD });
      await ProductFactory.create({ category: Category.FOOD });
      await ProductFactory.create({ category: Category.CLOTHS });

      const products = await Product.findByCategory(Category.FOOD);

      expect(products).toHaveLength(2);
      expect(products.every(p => p.category === Category.FOOD)).toBe(true);
    });

    test('should find products by price', async () => {
      await ProductFactory.create({ price: 25.50 });
      await ProductFactory.create({ price: 25.50 });
      await ProductFactory.create({ price: 50.00 });

      const products = await Product.findByPrice(25.50);

      expect(products).toHaveLength(2);
    });
  });

  describe('Product Validation', () => {
    test('should not allow a product without a name', async () => {
      await expect(
        ProductFactory.create({ name: null })
      ).rejects.toThrow();
    });

    test('should not allow a product without a description', async () => {
      await expect(
        ProductFactory.create({ description: null })
      ).rejects.toThrow();
    });

    test('should not allow a negative price', async () => {
      await expect(
        ProductFactory.create({ price: -1 })
      ).rejects.toThrow();
    });

    test('should not allow an invalid category', async () => {
      await expect(
        ProductFactory.create({ category: 'INVALID' })
      ).rejects.toThrow();
    });
  });
});
