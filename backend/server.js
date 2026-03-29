import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import paymentRoutes from "./routes/PaymentRoutes.js";
import cors from "cors";
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());

app.use(
  "/api/payment/webhook",
  express.raw({ type: "application/json" })
);

// 🔥 baaki routes ke liye JSON parser
app.use(express.json());

// routes
app.use("/api/payment", paymentRoutes);

connectDB();
app.listen(PORT, () => {
  console.log(`App is listening at PORT : ${PORT}`);
});