const express = require('express');
const router = express.Router();
const Crop = require('../models/Crop');
const Activity = require('../models/Activity');
const Expense = require('../models/Expense');
const { protect } = require('../middleware/auth');

router.use(protect);

// GET /api/reports/summary
router.get('/summary', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const userId = req.user._id;

    let dateFilter = {};
    if (startDate) dateFilter.$gte = new Date(startDate);
    if (endDate) dateFilter.$lte = new Date(endDate);

    const cropQuery = { user: userId };
    const actQuery = { user: userId };
    const expQuery = { user: userId };

    if (startDate || endDate) {
      cropQuery.sowingDate = dateFilter;
      actQuery.date = dateFilter;
      expQuery.date = dateFilter;
    }

    const [crops, activities, expenses] = await Promise.all([
      Crop.find(cropQuery),
      Activity.find(actQuery).populate('cropId', 'cropName'),
      Expense.find(expQuery).populate('cropId', 'cropName')
    ]);

    const totalCrops = crops.length;
    const activeCrops = crops.filter(c => c.status !== 'Harvested').length;
    const harvestedCrops = crops.filter(c => c.status === 'Harvested').length;

    const totalIncome = expenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
    const totalExpenses = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);

    // Activity breakdown
    const activityBreakdown = activities.reduce((acc, a) => {
      acc[a.type] = (acc[a.type] || 0) + 1;
      return acc;
    }, {});

    // Monthly expense/income for chart
    const monthlyData = {};
    expenses.forEach(e => {
      const month = new Date(e.date).toLocaleString('default', { month: 'short', year: 'numeric' });
      if (!monthlyData[month]) monthlyData[month] = { income: 0, expense: 0 };
      monthlyData[month][e.type] += e.amount;
    });

    res.json({
      success: true,
      data: {
        crops: { total: totalCrops, active: activeCrops, harvested: harvestedCrops },
        finances: {
          totalIncome,
          totalExpenses,
          profit: totalIncome - totalExpenses
        },
        activityBreakdown,
        monthlyData,
        recentActivities: activities.slice(0, 10)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
