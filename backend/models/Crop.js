const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  cropName: {
    type: String,
    required: [true, 'Crop name is required'],
    trim: true
  },
  variety: {
    type: String,
    trim: true
  },
  fieldLocation: {
    type: String,
    required: [true, 'Field location is required'],
    trim: true
  },
  sowingDate: {
    type: Date,
    required: [true, 'Sowing date is required']
  },
  expectedHarvestDate: {
    type: Date,
    required: [true, 'Expected harvest date is required']
  },
  status: {
    type: String,
    enum: ['Sown', 'Growing', 'Harvested'],
    default: 'Sown'
  },
  notes: {
    type: String,
    trim: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Crop', cropSchema);
