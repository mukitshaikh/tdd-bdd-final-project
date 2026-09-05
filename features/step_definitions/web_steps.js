const { When, Then } = require('@cucumber/cucumber');
const { Builder, By, until } = require('selenium-webdriver');

async function getElement(context, field) {
  const fieldMap = {
    id: 'product_id',
    name: 'product_name',
    description: 'product_description',
    available: 'product_available',
    category: 'product_category',
    price: 'product_price',
  };

  const key = field.trim().toLowerCase();

  if (!fieldMap[key]) {
    throw new Error(`Unknown field: ${field}`);
  }

  return await context.driver.wait(
    until.elementLocated(By.id(fieldMap[key])),
    5000
  );
}

When('I visit the {string}', async function (page) {
  if (page === 'Home Page') {
    await this.driver.get(this.base_url);
  }
});

Then('I should see {string} in the title', async function (text) {
  const title = await this.driver.getTitle();
  if (!title.includes(text)) {
    throw new Error(`Expected title to contain "${text}", got "${title}"`);
  }
});

Then('I should not see {string}', async function (text) {
  const source = await this.driver.getPageSource();
  if (source.includes(text)) {
    throw new Error(`Expected page not to contain "${text}"`);
  }
});

When('I set the {string} to {string}', async function (field, value) {
  const element = await getElement(this, field);
  await element.clear();
  await element.sendKeys(value);
});

When('I select {string} in the {string} dropdown', async function (value, field) {
  const element = await getElement(this, field);
  const options = await element.findElements(By.css('option'));

  for (const option of options) {
    const text = (await option.getText()).trim();

    if (text.toLowerCase() === value.trim().toLowerCase()) {
      await option.click();
      return;
    }
  }

  throw new Error(`Could not find option "${value}" in "${field}" dropdown`);
});

Then('the {string} field should be empty', async function (field) {
  const element = await getElement(this, field);
  const value = await element.getAttribute('value');

  if (value !== '') {
    throw new Error(`Expected "${field}" to be empty, got "${value}"`);
  }
});

When('I copy the {string} field', async function (field) {
  const element = await getElement(this, field);
  this.clipboard = await element.getAttribute('value');
});

When('I paste the {string} field', async function (field) {
  const element = await getElement(this, field);
  await element.clear();
  await element.sendKeys(this.clipboard || '');
});

Then('I should see {string} in the {string} field', async function (text, field) {
  const element = await getElement(this, field);
  const actual = await element.getAttribute('value');

  if (actual !== text) {
    throw new Error(
      `Expected "${text}" in "${field}" field but found "${actual}"`
    );
  }
});

Then('I should see {string} in the {string} dropdown', async function (text, field) {
  const element = await getElement(this, field);
  const selected = await element.findElement(By.css('option:checked'));
  const actual = (await selected.getText()).trim();

  if (actual.toLowerCase() !== text.toLowerCase()) {
    throw new Error(
      `Expected "${text}" in "${field}" dropdown but found "${actual}"`
    );
  }
});

When('I press the {string} button', async function (button) {
  const buttonId = `${button.trim().toLowerCase()}-btn`;

  const element = await this.driver.wait(
    until.elementLocated(By.id(buttonId)),
    5000
  );

  await this.driver.wait(
    until.elementIsEnabled(element),
    5000
  );

  await element.click();
});

Then('I should see {string} in the results', async function (name) {
  const results = await this.driver.wait(
    until.elementLocated(By.id('search_results')),
    this.wait_seconds * 1000
  );

  await this.driver.wait(
    until.elementTextContains(results, name),
    this.wait_seconds * 1000
  );

  const text = await results.getText();

  if (!text.includes(name)) {
    throw new Error(`Expected "${name}" in results`);
  }
});

Then('I should not see {string} in the results', async function (name) {
  const results = await this.driver.wait(
    until.elementLocated(By.id('search_results')),
    this.wait_seconds * 1000
  );

  const text = await results.getText();

  if (text.includes(name)) {
    throw new Error(`Expected "${name}" not to be in results`);
  }
});

Then('I should see the message {string}', async function (message) {
  const flash = await this.driver.wait(
    until.elementLocated(By.id('flash_message')),
    this.wait_seconds * 1000
  );

  await this.driver.wait(
    until.elementTextContains(flash, message),
    this.wait_seconds * 1000
  );

  const text = await flash.getText();

  if (!text.includes(message)) {
    throw new Error(`Expected message "${message}", got "${text}"`);
  }
});

When('I change {string} to {string}', async function (field, value) {
  const element = await getElement(this, field);
  await element.clear();
  await element.sendKeys(value);
});
