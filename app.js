const express = require('express');
const app = express();
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const signupRouter = require('./routers/signupRouter');
const loginRouter = require('./routers/loginRouter');
const expenseRouter = require('./routers/expenseRouter');
const razorpayRouter = require('./routers/razorpayRouter');
const premiumFeatureRoutes = require('./routers/premiumFeature');
const resetPasswordRoutes = require('./routers/resetpassword');

const connectDB = require('./utils/database');

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/user', signupRouter);
app.use('/user', loginRouter);
app.use('/expense', expenseRouter);
app.use('/razorpay', razorpayRouter); // It will contain two /premiummembership and /updatetransactionstatus
app.use('/premium', premiumFeatureRoutes); // It will show leaderboard
app.use('/password', resetPasswordRoutes);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'views', 'signup.html'));
});
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'views', 'login.html'));
});
app.get('/expense', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'views', 'expense.html'));
});

const startServer = async () => {
    await connectDB();

    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Server running on port ${port}`));
};

startServer().catch((err) => {
    console.error('Failed to start the server:', err.message);
    process.exitCode = 1;
});