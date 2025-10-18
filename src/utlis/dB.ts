import mongoose from "mongoose"

async function connectDB() {
    try{
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log("MongoDB Connected!!");
    }catch(error){
        console.error("Connection Failed", error);
        process.exit(1);
    }
};

export default connectDB;