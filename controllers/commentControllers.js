import { Blog } from "../models/blogModel.js"
import Comment from "../models/commentsModel.js"


export const createComment = async (req, res) => {
    try {
        //ye Blog ki Id h 
        const postId = req.params.id
        const userIdWhoCommentOnBlog = req.id
        //or comments obviously Body se aye ga 
        const { content } = req.body

        //or kis Blog pe comment kiya h woh ly rahi hu
        const blog = await Blog.findById(postId)
        if (!content) {
            return res.status(400).json({
                success: false,
                message: 'Text is required'
            })
        }

        // content	Comment ka actual text : userId	Kis user ne comment kiya (user ka _id): postId	Kis post/blog pe comment kiya
        // Yahan pe tum ek naya comment MongoDB database mai save kar rahi ho.
        const comment = await Comment.create({
            content,
            userId: userIdWhoCommentOnBlog,
            postId: postId
        })

        // Tumne comment ke andar userId field mai user ka ID save kiya tha.
        //Ab tum chah rahi ho ke userId ke andar full user ka data bhi la jaye (e.g. naam aur photo).
        //Ye populate() us user ka full detail laata hai jo comment kar raha hai.
        await comment.populate({
            //ye userId mer comment Model mai field ka name h 
            path: 'userId',
            select: 'firstName lastName photoURL'
        })

        // Tum comment bna rahi ho, aur uski ID us blog ke andar attach kar rahi ho — taake future me easily wo comment us blog se relate show hojaye.

        //blog document ke comments array me is naye comment._id ki ID insert kar rahe ho.
        blog.comments.push(comment._id)
        // Blog document ko update/save kar diya gaya — jisme ab us comment ki ID bhi store hai.
        await blog.save()
        return res.status(201).json({
            success: true,
            message: "Thanks for sharing your thoughts!",
            // ab mai fronend mai pura comment bhej rahi hu
            comment
        })


    } catch (error) {
        console.log(error.message)
        return res.status(404).json({
            success: false,
            message: 'comment not found'
        })
    }
}

export const getCommentsOfPost = async (req, res) => {
    try {
        const blogId = req.params.id
        //woh post/blog find kre gy jis mai comments hongy Matlab — us blog ke saare comments le aaye.
        //Descending (-1) → example Naya comment (5th) list ke top pe dikhayega, baaki purane uske neeche.
        //Ascending (1) → example Naya comment (5th) list ke last me dikhayega, purane comments upar rahenge.
        //mai is blog Id k throught comment find krahi hu 
        //jab user comment ke ga toh oska name last name or photo show hogi
        const comment = await Comment.find({ postId: blogId }).populate({
            path: 'userId',
            select: 'firstName lastName photoURL'
        }).sort({ createdAt: -1 })
        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'No Comments Found For This Blog'
            })
        }
        return res.status(200).json({
            success: true,
            comment
        })

    } catch (error) {
        console.log(error.message)
        return res.status(404).json({
            success: false,
            message: 'Comment not found'
        })
    }
}

export const deleteComment = async (req, res) => {
    try {
        //comment ki id
        const commentId = req.params.id
        //jo login h user
        const author = req.id

        //user jo comment kre ga osko delete krne k liye comment db mai os comment ki Id fine kro
        const comment = await Comment.findById(commentId)
        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            })
        }
        //yahan maine ek check laga deya k agr authorize nhi h toh delete nhi krpaye ga
        if (comment.userId.toString() !== author) {
            return res.status(403).json({
                success: false,
                message: 'UnAuthorized to delete this comment'
            })
        }

        const blogId = comment.postId

        //Delete comment logic
        //woh comment delete hojaye hojaye ga
        await Comment.findByIdAndDelete(commentId)

        //Now Remove comment Id from Blog 
        await Blog.findByIdAndUpdate(blogId, {
            $pull: { comments: commentId }
        })
        res.status(200).json({
            success: true,
            message: "Comment deleted successfully "
        })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to delete comment'
        })
    }
}

export const editComment = async (req, res) => {
    try {
        const userId = req.id
        //ye conten mai object body se lyrahi hu
        const { content } = req.body
        const commentId = req.params.id

        const comment = await Comment.findById(commentId);
        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }
        // check if the user owns the comment

        //comment.userId → database me jo user ne ye comment banaya tha uska ID hota hai (MongoDB ObjectId form me).
        //.toString() → kyunki ObjectId ek object hota hai, compare karne ke liye usko string me convert karna padta hai.
        //userId → current logged-in user ka ID (jo token ya session se aaya hai).
        if (comment.userId.toString() !== userId) {
            return res.status(403).json({ success: false, message: 'Not authorized to edit this comment' });
        }

        //jab sab kuch thik ho toh ye ho
        //jo content body se aye ga wohi mai is db k content mai save kro gi
        comment.content = content;
        comment.editedAt = new Date();

        await comment.save();

        res.status(200).json({ success: true, message: 'Comment updated successfully', comment });

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to edit comment'
        })
    }
}

export const likeTheComment = async (req, res) => {
    try {
        const userId = req.id; // Assuming you're using auth middleware to get user ID
        const commentId = req.params.id;

        //Us ObjectId se User collection me jaake poora user document laata hai.
        // Sirf "userId" pass karne ka reason ye hai ke tum pura User charahi ho
        const comment = await Comment.findById(commentId).populate("userId");
        if (!comment) {
            return res.status(404).json({ success: false, message: "Comment not found" });
        }

        // Agar alreadyLiked true hai → unlike kar do (remove userId from array)
        //Agar false hai → like kar do (push userId into array)
        const alreadyLiked = comment.likes.includes(userId);

        if (alreadyLiked) {
            // If already liked, unlike it
            comment.likes = comment.likes.filter(id => id !== userId);
            comment.numberOfLikes -= 1;
        } else {
            // If not liked yet, like it
            comment.likes.push(userId);
            comment.numberOfLikes += 1;
        }
        await comment.save();
        res.status(200).json({
            success: true,
            message: alreadyLiked ? "Comment unliked" : "Comment liked",
            updatedComment: comment,
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Something went wrong while liking the comment",
            error: error.message,
        });
    }
};

//ye controller user ki profile pe oske all comments show krega jo oske blogs pe kiye gaye hn 
export const getAllCommentsOnMyBlogs = async (req, res) => {
    //mere sare Blogs mai jitne bhi comments aye hn on k liye hn 
    try {
        const userId = req.id; // assuming you're using auth middleware jo login hoga user

        // Step 1: Find all blog posts created by the logged-in user
        // Yaha "_id" diya hai, iska matlab:
        //Sirf _id field aayegi Blog ki _id h 
        //jo login h onke all blog id ki bases pe lay aye ga 
        const myBlogs = await Blog.find({ author: userId }).select("_id");
        //yahn yehi kaam horaha h tamaam blog ki id lay raha h 
        const blogIds = myBlogs.map(blog => blog._id);

        if (blogIds.length === 0) {
            return res.status(200).json({
                // Direct response return kar diya:
                //totalComments: 0 → kyunki koi blog hi nahi, to comments ka count bhi 0.
                //comments: [] → empty array, kyunki koi comment nahi.
                //message → user ko clear batane ke liye.
                success: true,
                totalComments: 0,
                comments: [],
                message: "No blogs found for this user.",
            });
        }

        //jab sab kuch thik ho
        // Step 2: Find all comments on these blogs
        //tum basically apne blogs ke saath unke saare comments mang rahi ho.
        //ye bata raha k h kis blog pe kitne comments aye hn 
        //postId → comment kis blog par likha gaya hai.
        //$in: blogIds → ek list hai (array) tumhare saare blogs ke IDs ki.
        //To pehle tum blog IDs la rahi ho (blogIds), phir un IDs ka use karke comments nikal rahi ho.
        const comments = await Comment.find({ postId: { $in: blogIds } })
            //ye userId or postId mere comments ki fields h 
            //Tum comments table se wo comments la rahi ho jo tumhare blogs pe hai,
            //aur har comment me user ka naam/email + blog ka title bhi attach kar rahi ho.
            .populate("userId", "firstName lastName email")
            .populate("postId", "title");

        res.status(200).json({
            success: true,
            //"Total comments kitne hain tumhare sab blogs par."
            totalComments: comments.length,
            //yahn mai pura comments pass krahi hu 
            comments,
        });
    } catch (error) {
        console.error("Error fetching comments on user's blogs:", error);
        res.status(500).json({
            success: false,
            message: "Failed to get comments.",
        });
    }
};