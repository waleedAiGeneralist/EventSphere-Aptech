const mongoose = require('mongoose');

const applicationDocSchema = new mongoose.Schema({
    name: { type: String, required: true },
    docType: { type: String, default: 'Document' },
    fileUrl: { type: String, required: true }
}, { _id: true });

const exhibitorApplicationSchema = new mongoose.Schema({
    expo: { type: mongoose.Schema.Types.ObjectId, ref: 'Expo', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    exhibitorProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'ExhibitorProfile' },
    companyName: { type: String, required: true, trim: true },
    industry: { type: String, default: 'Technology', trim: true },
    contactPerson: { type: String, default: '', trim: true },
    contactEmail: { type: String, required: true, trim: true },
    contactPhone: { type: String, default: '', trim: true },
    productsServices: [{ type: String }],
    documents: [applicationDocSchema],
    preferredBoothType: {
        type: String,
        enum: ['Standard', 'Corner', 'Island', 'Premium'],
        default: 'Standard'
    },
    preferredBooth: { type: mongoose.Schema.Types.ObjectId, ref: 'Booth', default: null },
    assignedBooth: { type: mongoose.Schema.Types.ObjectId, ref: 'Booth', default: null },
    notes: { type: String, default: '' },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    adminRemarks: { type: String, default: '' }
}, { timestamps: true });

exhibitorApplicationSchema.index({ expo: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('ExhibitorApplication', exhibitorApplicationSchema);
