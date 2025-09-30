import mongoose from "mongoose";

const blogsSchema = new mongoose.Schema({
    title: {
        type: String,
        require: true
    },
    subtitle: {
        type: String,
    },
    description: {
        type: String,
    },
    thumbnail: {
        type: String,
    },
    author: {
        //The model name registered using mongoose.model("User", schema) ye schema ka actual name dety hn Toh woh sirf ID save hoti hai. Us ID ke andar jo actual user ka naam, photo, etc. hai — woh direct nahi aata.
        type: mongoose.Schema.ObjectId,
        ref: 'User'
    },
    category: {
        type: String,
    },
    likes: [{ type: mongoose.Schema.ObjectId, ref: 'User' }],
    //comment ka alaga db h jis jis blog pe comment hogay woh ajaye gy 
    comments: [{ type: mongoose.Schema.ObjectId, ref: 'Comment' }],
    isPublish: {
        type: Boolean,
        default: false
    }

},
    {
        timestamps: true
    }
)

export const Blog = mongoose.model('Blog', blogsSchema)