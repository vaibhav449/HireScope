const express = require('express');
const cors = require('cors');
const connectDB=require("./config/dbconfig")
const app = express();
const PORT = process.env.PORT || 3000;

// routes requiring
const authRoutes=require("./routes/authRoutes");
// Middleware
app.use(cors({
  origin: 'http://127.0.0.1:5173'
}));
app.use(express.json());

// routing
app.use('/api/auth',authRoutes);
app.use('/api/test',);
// Sample route
app.get('/', (req, res) => {
  res.send('Hello World from Express!');
});


// Start server
const startServer = async () => {
  const connected = await connectDB();
  if (connected) {
    const PORT = process.env.PORT_NO || 3000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } else {
    console.error('Failed to connect to database. Server not started.');
    process.exit(1);
  }
};

startServer();
