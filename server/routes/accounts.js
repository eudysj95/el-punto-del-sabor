const express = require('express');
const router = express.Router();
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// GET /api/accounts — list accounts with computed balances, optional ?type= filter
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.type) {
      filter.type = req.query.type;
    }
    const accounts = await Account.find(filter).sort({ name: 1 });

    // Compute balance for each account: SUM of all transaction amounts
    // charge = positive, payment = negative (enforced by Transaction pre-validate hook)
    const balances = await Transaction.aggregate([
      { $match: { account: { $in: accounts.map((a) => a._id) } } },
      { $group: { _id: '$account', balance: { $sum: '$amount' } } },
    ]);

    const balanceMap = Object.fromEntries(
      balances.map((b) => [String(b._id), b.balance])
    );

    const accountsWithBalance = accounts.map((a) => ({
      ...a.toObject(),
      balance: balanceMap[String(a._id)] ?? 0,
    }));

    res.json(accountsWithBalance);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/accounts/:id — get single account with computed balance
router.get('/:id', async (req, res) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const [balanceResult] = await Transaction.aggregate([
      { $match: { account: account._id } },
      { $group: { _id: null, balance: { $sum: '$amount' } } },
    ]);

    res.json({
      ...account.toObject(),
      balance: balanceResult ? balanceResult.balance : 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/accounts — create account (auth required)
router.post('/', auth, async (req, res) => {
  try {
    const { name, type, phone } = req.body;
    if (!name || !type) {
      return res.status(400).json({ error: 'name and type are required' });
    }
    const account = await Account.create({ name, type, phone });
    res.status(201).json(account);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/accounts/:id — update account (auth required)
router.put('/:id', auth, async (req, res) => {
  try {
    const account = await Account.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }
    res.json(account);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/accounts/:id — delete account (auth required, blocks if transactions exist)
router.delete('/:id', auth, async (req, res) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const txCount = await Transaction.countDocuments({ account: account._id });
    if (txCount > 0) {
      return res.status(409).json({
        error: 'Cannot delete account with existing transactions',
        transactionCount: txCount,
      });
    }

    await account.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
