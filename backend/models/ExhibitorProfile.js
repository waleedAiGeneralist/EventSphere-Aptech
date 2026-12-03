const mongoose = require('mongoose');

const productServiceSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    category: { type: String, default: 'General', trim: true },
    description: { type: String, default: '', trim: true }
}, { _id: true });

const documentSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    docType: { type: String, default: 'Business License', trim: true },
    fileUrl: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now }
}, { _id: true });

const exhibitorProfileSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    companyName: { type: String, required: true, trim: true },
    industry: { type: String, default: 'Technology', trim: true },
    tagline: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    logoUrl: { type: String, default: '' },
    website: { type: String, default: '', trim: true },
    contactPerson: { type: String, default: '', trim: true },
    contactEmail: { type: String, default: '', trim: true },
    contactPhone: { type: String, default: '', trim: true },
    address: { type: String, default: '', trim: true },
    productsServices: [productServiceSchema],
    documents: [documentSchema],
    socialLinks: {
        linkedin: { type: String, default: '' },
        twitter: { type: String, default: '' },
        instagram: { type: String, default: '' }
    }
}, { timestamps: true });

module.exports = mongoose.model('ExhibitorProfile', exhibitorProfileSchema);
