const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, default: 'exhibutor' },
    category: {
        type: String,
        enum: ['bug', 'feature', 'support', 'general'],
        default: 'general'
    },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
        type: String,
        enum: ['open', 'reviewed', 'resolved'],
        default: 'open'
    }
}, { timestamps: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
