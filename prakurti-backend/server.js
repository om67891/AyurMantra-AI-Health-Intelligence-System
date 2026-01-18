const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const testRoutes = require('./routes/test.routes.js');
const userRoutes = require('./routes/user.routes.js');
const authRoutes = require('./routes/auth.routes.js'); // NEW IMPORT
const connectDB = require('./config/db.js');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/test', testRoutes);
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes); // NEW ROUTE MOUNT

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});