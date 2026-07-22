const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const Account = require('../models/Account');
const auth = require('../middleware/auth');

// GET /api/transactions — list transactions, optional ?account= filter
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.account) {
      filter.account = req.query.account;
    }
    const transactions = await Transaction.find(filter)
      .populate('account', 'name type')
      .sort({ createdAt: -1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/transactions/:id — get single transaction
router.get('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('account', 'name type');
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/transactions — create transaction (auth required)
router.post('/', auth, async (req, res) => {
  try {
    const { account, type, amount, description, items } = req.body;
    if (!account || !type || amount === undefined) {
      return res.status(400).json({ error: 'account, type, and amount are required' });
    }

    // Verify account exists
    const existingAccount = await Account.findById(account);
    if (!existingAccount) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const transaction = await Transaction.create({ account, type, amount, description, items });
    const populated = await transaction.populate('account', 'name type');
    res.status(201).json(populated);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
