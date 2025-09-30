import mongoose from 'mongoose';

//comment krne wali personality ka Model banao gi 
const commentSchema = new mongoose.Schema(
  {
    //iska matlab comment krna h jo by default True h
    content: {
      type: String,
      required: true,
    },
    //jis post pe comment kre ga os blog ki Id 
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Blog'
    },
    //jo user comment kre ga oski Id 
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    //ye like comment k like k liye h k comment ko kitne logo ne like kiya h 
    likes: {
      type: Array,
      default: [],
    },
    numberOfLikes: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Comment = mongoose.model('Comment', commentSchema);

export default Comment;