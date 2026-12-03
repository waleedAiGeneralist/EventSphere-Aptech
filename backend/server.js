require("dotenv").config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./Config/connectDB');
const authRouter = require('./routes/authRoute');
const expoRouter = require('./routes/expoRoute');
const exhibitorRouter = require('./routes/exhibitorRoute');
const messageRouter = require('./routes/messageRoute');
const feedbackRouter = require('./routes/feedbackRoute');
const seedDatabase = require('./utils/seedDatabase');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/auth', authRouter);
app.use('/api/expos', expoRouter);
app.use('/api/exhibutor', exhibitorRouter);
app.use('/api/exhibitor', exhibitorRouter);
app.use('/api/messages', messageRouter);
app.use('/api/feedback', feedbackRouter);

app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'EventSphere API running' });
});

const startServer = async () => {
    await connectDB();
    await seedDatabase();
    app.listen(PORT, () => {
        console.log(`Server is running at http://localhost:${PORT}`);
    });
};

if (require.main === module) {
    startServer();
}

module.exports = app;
