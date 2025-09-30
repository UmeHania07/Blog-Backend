import mongoose from "mongoose";


const connectionDB = async () => {
    {
        try {
            await mongoose.connect(process.env.MONGO_URL)
            console.log("MongoDB is Connected successfully.")
        } catch (error) {
            console.log("Connection is Failed!", error.message)
        }
    }
}

export default connectionDB