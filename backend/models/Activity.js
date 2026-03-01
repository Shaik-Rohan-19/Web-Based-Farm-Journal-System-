const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  cropId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Crop',
    required: [true, 'Crop reference is required']
  },
  type: {
    type: String,
    enum: ['Sowing', 'Irrigation', 'Fertilizer', 'Harvest', 'Pesticide', 'Other'],
    required: [true, 'Activity type is required']
  },
  date: {
    type: Date,
    required: [true, 'Activity date is required'],
    default: Date.now
  },
  quantity: {
    type: Number,
    min: 0
  },
  quantityUnit: {
    type: String,
    trim: true
  },
  cost: {
    type: Number,
    default: 0,
    min: 0
  },
  notes: {
    type: String,
    trim: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Activity', activitySchema);
