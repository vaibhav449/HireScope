const express = require('express');
const cors = require('cors');
const connectDB=require("./config/dbconfig")
const app = express();
const PORT = process.env.PORT || 3000;
// top of src/app.js

// routes requiring
const authRoutes=require("./routes/authRoutes");
const testRoutes=require("./routes/testRoutes");
const adminRoutes = require("./routes/admin"); 
// Middleware
app.use(cors({
  origin: '*'
}));
app.use(express.json());

// routing
app.use('/api/auth',authRoutes);
app.use('/api/test',testRoutes);
app.use("/admin", adminRoutes); // Add this line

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
