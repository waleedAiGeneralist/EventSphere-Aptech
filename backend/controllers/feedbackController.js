const Feedback = require('../models/Feedback');

const submitFeedback = async (req, res) => {
    try {
        const { category, rating, subject, message } = req.body;
        if (!subject || !message) {
            return res.status(400).json({ success: false, message: 'Subject and message are required' });
        }
        const feedback = await Feedback.create({
            user: req.user.id,
            role: req.user.role,
            category: category || 'general',
            rating: rating || 5,
            subject: subject.trim(),
            message: message.trim()
        });
        return res.status(201).json({ success: true, message: 'Feedback submitted successfully', data: feedback });
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Failed to submit feedback', error: error.message });
    }
};

const getMyFeedback = async (req, res) => {
    try {
        const list = await Feedback.find({ user: req.user.id }).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, count: list.length, data: list });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch feedback', error: error.message });
    }
};

module.exports = { submitFeedback, getMyFeedback };
