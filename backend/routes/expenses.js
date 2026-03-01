const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const { protect } = require('../middleware/auth');

router.use(protect);

// GET /api/expenses
router.get('/', async (req, res) => {
  try {
    const { type, cropId, startDate, endDate } = req.query;
    let query = { user: req.user._id };

    if (type) query.type = type;
    if (cropId) query.cropId = cropId;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(query)
      .populate('cropId', 'cropName')
      .sort({ date: -1 });

    // Calculate totals
    const totals = expenses.reduce((acc, exp) => {
      if (exp.type === 'income') acc.totalIncome += exp.amount;
      else acc.totalExpenses += exp.amount;
      return acc;
    }, { totalIncome: 0, totalExpenses: 0 });

    totals.profit = totals.totalIncome - totals.totalExpenses;

    res.json({ success: true, count: expenses.length, data: expenses, totals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/expenses
router.post('/', async (req, res) => {
  try {
    const expense = await Expense.create({ ...req.body, user: req.user._id });
    await expense.populate('cropId', 'cropName');
    res.status(201).json({ success: true, data: expense });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// PUT /api/expenses/:id
router.put('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    ).populate('cropId', 'cropName');
    if (!expense) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, data: expense });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE /api/expenses/:id
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!expense) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Record deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
