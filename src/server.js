require('dotenv').config();

const app = require('./app');
const { connectDB } = require('./db');

if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
  console.error('Thieu MONGODB_URI hoac JWT_SECRET');
  process.exit(1);
}

connectDB(process.env.MONGODB_URI)
  .then(() => {
    const port = process.env.PORT || 3000;

    app.listen(port, () => {
      console.log(`Notes API running on ${port}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });