const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/eventsphere';
        await mongoose.connect(mongoUri);
        console.log('MongoDb connected successfully');
    } catch (err) {
        console.log('DB connection error', err);
        process.exit(1);
    }
};
module.exports = connectDB;
