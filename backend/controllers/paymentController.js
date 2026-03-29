import crypto from "crypto";
import Payment from "../models/Payment.js"
import razorpay from "../config/razorpay.js"

export const createOrder = async(req , res)=>{
    try{
        const order = await razorpay.orders.create({
            amount:500*100,
            currency:"INR",
        });

        await Payment.create({
            orderId:order.id,
            amount:order.amount,
            status:"PENDING",
        });
        res.json(order);
    }catch(err){
        res.status(500).json({error : err.message});
    }
};

export const verifyPayment = (req , res) => {
    try{

        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
        } = req.body;

        if(!razorpay_order_id || !razorpay_payment_id || !razorpay_signature){
            return res.status(400).json({
                success:false,
                message:"Missing payment details"
            });
        }

        const body = `${razorpay_order_id}|${razorpay_payment_id}`;
        const expectedSignature = crypto
        .createHmac("sha256" , process.env.RAZORPAY_KEY_SECRET)
        .update(body)
        .digest("hex");
        const isValid = expectedSignature === razorpay_signature;
        if(!isValid){
            return res.status(400).json({
                success:false,
                message:"Invalid payment signature"
            })
        }

        return res.status(200).json({
            success:true,
            message:"Payment verified successfully",
            data:{
                orderId:razorpay_order_id,
                paymentId:razorpay_payment_id,
            }
        });
    }catch(err){
        console.log("Verify Payment Error : ",  error);
        return res.status(500).json({
            success:false,
            message:"Internal server error during verification",
        })
    }
};

export const razorpayWebhook = async(req , res)=>{
    try{
        const signature = req.headers['x-razorpay-signature'];
        if(!signature){
            return res.status(400).send("Missing signature")
        }
        const expectedSignature = crypto
           .createHmac("sha256" , process.env.RAZORPAY_WEBHOOK_SECRET)
           .update(req.body)
           .digest("hex");
        
        if(signature !== expectedSignature){
            console.error("Invalid webhook signature");
            return res.status(400).send("Invalid signature");
        }

        const event = JSON.parse(req.body);
        console.log(`Webhook Event Received : ${event.event}`);

        if(event.event === "payment.captured"){
            const payment = event.payload.payment.entity;
            const existing = await Payment.findOne({
                paymentId:payment.id,
            });

            if(existing && existing.status === "SUCCESS"){
                console.log("Duplicate Webhook ignored");
                return res.status(200).send("Already processes");
            }

            await Payment.findOneAndUpdate(
                {orderId:payment.order_id},
                {
                    paymentId:payment.id,
                    status:"SUCCESS",
                }
            );
            console.log("Payment marked SUCCESS in DB");
        }

        if(event.event === "payment.failed"){
            const payment = event.payload.payment.entity;
            await Payment.findOneAndUpdate(
                {orderId:payment.order_id},
                {
                    paymentId:payment.id,
                    status:"FAILED",
                }
            );
            console.log("Payment marked Failed in DB");
        }

        return res.status(200).send("Webhook Processed");

    }catch(error){
        console.error("Webhook Error : " , error);
    }
}
