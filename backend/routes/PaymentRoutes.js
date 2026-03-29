import express from "express"
const router = express.Router();
import {
    createOrder ,
    verifyPayment,
    razorpayWebhook 
} from '../controllers/paymentController.js';

router.post("/create-order" , createOrder);
router.post("/verify" , verifyPayment);
router.post("/webhook", razorpayWebhook);

export default router;