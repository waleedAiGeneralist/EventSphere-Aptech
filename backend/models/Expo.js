const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
    title: { type: String, required: true },
    speaker: { type: String, default: '' },
    topic: { type: String, default: '' },
    location: { type: String, default: '' },
    timeSlot: { type: String, default: '' }
}, { _id: true });

const expoSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    theme: { type: String, default: '', trim: true },
    category: { type: String, default: 'General', trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    location: { type: String, required: true, trim: true },
    venue: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
    registrationDeadline: { type: Date },
    status: {
        type: String,
        enum: ['upcoming', 'ongoing', 'completed'],
        default: 'upcoming'
    },
    floorPlan: {
        hallName: { type: String, default: 'Main Exhibition Hall A' },
        rows: { type: Number, default: 3 },
        cols: { type: Number, default: 4 },
        zones: [{ type: String }]
    },
    requiredDocuments: [{ type: String }],
    schedule: [sessionSchema],
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Expo', expoSchema);
