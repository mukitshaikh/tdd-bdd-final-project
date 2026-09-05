const { Given, Before } = require('@cucumber/cucumber');
const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:3000/products';

Before(async function () {
  const response = await axios.get(API_URL);

  for (const product of response.data) {
    await axios.delete(`${API_URL}/${product.id}`);
  }
});

Given('the following products', async function (dataTable) {
  const products = dataTable.hashes();

  for (const product of products) {
    const payload = {
      name: product.name,
      description: product.description,
      price: parseFloat(product.price),
      available: product.available.toLowerCase() === 'true',
      category: product.category.toUpperCase()
    };

    const response = await axios.post(API_URL, payload);

    if (response.status !== 201) {
      throw new Error(
        `Expected HTTP 201 when creating ${product.name}, got ${response.status}`
      );
    }
  }
});