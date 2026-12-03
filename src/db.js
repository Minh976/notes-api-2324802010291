const mongoose = require('mongoose');

mongoose.set('sanitizeFilter', true);

async function connectDB(uri) {
  if (!uri) {
    throw new Error('Thieu MONGODB_URI');
  }

  return mongoose.connect(uri);
}

module.exports = { connectDB };