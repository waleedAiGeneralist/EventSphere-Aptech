const mongoose = require('mongoose');

const showcasedProductSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'Product', trim: true },
    description: { type: String, default: '', trim: true }
}, { _id: true });

const staffMemberSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    role: { type: String, default: 'Booth Representative', trim: true },
    email: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true },
    shift: { type: String, default: 'Full Day', trim: true }
}, { _id: true });

const boothSchema = new mongoose.Schema({
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true },
    boothNumber: { type: String, required: true, trim: true },
    zone: { type: String, default: 'Zone A', trim: true },
    row: { type: Number, required: true },
    col: { type: Number, required: true },
    size: { type: String, default: '3x3m' },
    type: {
        type: String,
        enum: ['Standard', 'Corner', 'Island', 'Premium'],
        default: 'Standard'
    },
    price: { type: Number, default: 500 },
    amenities: [{ type: String }],
    status: {
        type: String,
        enum: ['available', 'reserved', 'occupied', 'maintenance'],
        default: 'available'
    },
    reservedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    exhibitorProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'ExhibitorProfile', default: null },
    showcasedProducts: [showcasedProductSchema],
    staffInfo: [staffMemberSchema],
    boothNotes: { type: String, default: '' }
}, { timestamps: true });

boothSchema.index({ expo: 1, boothNumber: 1 }, { unique: true });

module.exports = mongoose.model('Booth', boothSchema);
