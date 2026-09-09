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

    test('should find available products by default', async () => {
      await ProductFactory.create({ available: true });
      await ProductFactory.create({ available: false });

      const products = await Product.findByAvailability();

      expect(products).toHaveLength(1);
      expect(products[0].available).toBe(true);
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

  // ==========================================
  // EXERCISE 2
  // ==========================================

  describe('Product Model - Read', () => {
    test('should read a product', async () => {
      const productData = ProductFactory.build();
      delete productData.id;

      const savedProduct = await Product.create(productData);

      expect(savedProduct.id).toBeDefined();

      const foundProduct = await Product.findByPk(savedProduct.id);

      expect(foundProduct.id).toBe(savedProduct.id);
      expect(foundProduct.name).toBe(productData.name);
      expect(foundProduct.description).toBe(productData.description);
      expect(parseFloat(foundProduct.price)).toBe(productData.price);
    });
  });

  test('should update a product', async () => {
    const productData = ProductFactory.build();
    delete productData.id;

    const savedProduct = await Product.create(productData);

    expect(savedProduct.id).toBeDefined();

    savedProduct.description = 'testing';

    const originalId = savedProduct.id;

    await savedProduct.save();

    expect(savedProduct.id).toBe(originalId);
    expect(savedProduct.description).toBe('testing');

    const products = await Product.findAll();

    expect(products.length).toBe(1);
    expect(products[0].id).toBe(originalId);
    expect(products[0].description).toBe('testing');
  });

  test('should delete a product', async () => {
    await Product.destroy({
      where: {},
      truncate: true,
      cascade: true,
      force: true,
      restartIdentity: true
    });

    const dataToCreate = ProductFactory.build();

    const savedProduct = await Product.create(dataToCreate);

    let products = await Product.findAll();

    expect(products.length).toBe(1);

    await savedProduct.destroy();

    products = await Product.findAll();

    expect(products.length).toBe(0);
  });

  test('should list all products in the database', async () => {
    let products = await Product.findAll();

    expect(products.length).toBe(0);

    for (let i = 0; i < 5; i++) {
      const productData = ProductFactory.build();
      delete productData.id;

      await Product.create(productData);
    }

    products = await Product.findAll();

    expect(products.length).toBe(5);
  });

  test('should find a product by name', async () => {
    const products = await ProductFactory.createList(5);

    const name = products[0].name;

    const count = products.filter(
      product => product.name === name
    ).length;

    const found = await Product.findByName(name);

    expect(found.length).toBe(count);

    for (const product of found) {
      expect(product.name).toBe(name);
    }
  });

  test('should find products by availability', async () => {
    const products = await ProductFactory.createList(10);

    const available = products[0].available;

    const count = products.filter(
      product => product.available === available
    ).length;

    const found = await Product.findByAvailability(available);

    expect(found.length).toBe(count);

    for (const product of found) {
      expect(product.available).toBe(available);
    }
  });

  test('should find products by category', async () => {
    const products = await ProductFactory.createList(10);

    const category = products[0].category;

    const count = products.filter(
      product => product.category === category
    ).length;

    const found = await Product.findByCategory(category);

    expect(found.length).toBe(count);

    for (const product of found) {
      expect(product.category).toBe(category);
    }
  });
});
