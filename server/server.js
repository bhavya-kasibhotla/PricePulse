require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const commodityRoutes = require("./routes/commodityRoutes");
const geographyRoutes = require("./routes/geographyRoutes");
const marketRoutes = require("./routes/marketRoutes");
const priceRoutes = require("./routes/priceRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/commodities", commodityRoutes);
app.use("/api/geographies", geographyRoutes);
app.use("/api/markets", marketRoutes);
app.use("/api/prices", priceRoutes);
app.use("/api/analytics", analyticsRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "PricePulse API is running",
  });
});

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
