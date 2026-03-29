import mongoose from "mongoose";
const PaymentSchema = new mongoose.Schema({
    orderId:String,
    paymentId:String,
    amount:Number,
    status:{
        type:String,
        enum:["PENDING" , "SUCCESS" , "FAILED"],
        default:"PENDING",
    },
    createdAt:{
        type:Date,
        default:Date.now,
    }
});

const Payment = mongoose.model("Payment" , PaymentSchema);
export default Payment;
