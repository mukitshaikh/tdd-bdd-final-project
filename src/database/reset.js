require('dotenv').config();
const { sequelize } = require('./connection');

async function resetDatabase() {
  try {
    await sequelize.sync({ force: true });
    console.log('Database reset successfully.');
  } catch (error) {
    console.error('Unable to reset database:', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

resetDatabase();
