const {
  BeforeAll,
  AfterAll,
  Before,
  setDefaultTimeout,
} = require('@cucumber/cucumber');

const { Builder } = require('selenium-webdriver');
const firefox = require('selenium-webdriver/firefox');

setDefaultTimeout(30000);

let driver;

BeforeAll(async function () {
  const options = new firefox.Options();
  options.addArguments('-headless');

  driver = await new Builder()
    .forBrowser('firefox')
    .setFirefoxOptions(options)
    .build();

  await driver.manage().setTimeouts({
    implicit: 5000,
    pageLoad: 30000,
    script: 30000,
  });
});

Before(function () {
  this.driver = driver;
  this.base_url = process.env.BASE_URL || 'http://localhost:3000';
  this.wait_seconds = Number(process.env.WAIT_SECONDS || 30);
});

AfterAll(async function () {
  if (driver) {
    await driver.quit();
  }
});