/**
 * Clear all transactions to fix sign inversion bug.
 * Old transactions had charges as positive (wrong).
 * Run: node clear-transactions.js
 */
require('dotenv').config();

const mongoose = require('mongoose');
const Transaction = require('./models/Transaction');

const MONGODB_URI = process.env.MONGODB_URI;

async function clearTransactions() {
  if (!MONGODB_URI) {
    console.error('MONGODB_URI environment variable is required');
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  const result = await Transaction.deleteMany({});
  console.log(`Deleted ${result.deletedCount} old transactions`);

  await mongoose.disconnect();
  console.log('Done. New transactions will have correct signs.');
}

clearTransactions().catch((err) => {
  console.error('Failed:', err.message);
  process.exit(1);
});
