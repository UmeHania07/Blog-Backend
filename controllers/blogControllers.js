import { Blog } from "../models/blogModel.js"
import cloudinary from "../utlis/cloudinary.js"
import getDataUri from "../utlis/dataUri.js"

export const createBlog = async (req, res) => {
    try {
        const { title, category } = req.body
        if (!title || !category) {
            return res.status(400).json({
                success: false,
                message: "Blog title and category is required"
            })
        }
        //ye req.id middleware se arahi hn userId
        const blog = await Blog.create({
            title,
            category,
            author: req.id
        })
        return res.status(201).json({
            success: true,
            message: "Blog created successfully",
            blog
        })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to createBlog'
        })
    }
}

export const updateBlog = async (req, res) => {
    try {
        //ye blogId blogRouter se araha h 
        const blogId = req.params.blogId
        const { title, subtitle, description, category } = req.body;
        const file = req.file;

        let blog = await Blog.findById(blogId)
        if (!blog) {
            return res.status(404).json({
                message: "Blog not found!"
            })
        }
        let thumbnail;
        if (file) {
            const fileUri = getDataUri(file)
            thumbnail = await cloudinary.uploader.upload(fileUri)
        }
        //yeauthor: req.id middleware se arahi h 
        const updateData = { title, subtitle, description, category, author: req.id, thumbnail: thumbnail?.secure_url };
        blog = await Blog.findByIdAndUpdate(blogId, updateData, { new: true });
        res.status(200).json({
            success: true,
            message: "Blog updated successfully",
            blog
        });

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to updatedBlog'
        })
    }
}

export const getOwnBlogs = async (req, res) => {
    try {
        const userId = req.id
        if (!userId) {
            return res.status(400).json({
                message: "User ID is required"
            })
        }
        //author ka jo user ID hai, uske firstName, lastName, aur photoURL bhi le aao. Current user ke sare blogs find karta hai.Har blog ke andar author ka naam aur photo bhi populate karta hai.
        //Woh saare blogs find karo jinka author userId hai."
        //Yeh userId wo hota hai jo tum login user se middleware ke zariye le rahi hoti ho:
        //jab populate use krty hn toh ye ID k sath jo mai bolo gi dega 
        const blogs = await Blog.find({ author: userId }).populate({
            path: "author",
            select: "firstName lastName photoURL"
        })
        if (!blogs) {
            return res.status(404).json({
                success: false,
                message: "No Blogs Founds",
                blogs: []
            })
        }
        //agr sab kuch thik h toh ye code chaly
        return res.status(200).json({
            blogs,
            success: true,
        })


    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Error Fetching Blogs'
        })
    }
}

export const deleteBlog = async (req, res) => {
    try {
        //ye id route mai se araha h 
        const blogId = req.params.id
        const authorId = req.id
        const blog = await Blog.findById(blogId)
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not Found'
            })
        }
        //Just for security perpose k koi author k bagair delete na krskhy blog
        if (blog.author.toString() !== authorId) {
            return res.status(403).json({
                success: false,
                message: 'unAuthorized to Delete this Blog '
            })
        }
        //Delete Blog
        await Blog.findByIdAndDelete(blogId)

        res.status(200).json({
            success: true,
            message: 'Blog deleted successfully '
        })


    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to Delete Blog'
        })
    }
}

export const getPublishedBlog = async (_, res) => {
    try {
        //Iska matlab: blogs ko latest first order me sort karo.-1 → descending order (newest to oldest).
        //Har blog ke saath uska author ka data bhi lao jo kisi dusri collection (probably User) me hoga.
        //find({ isPublish: true }) → MongoDB se published docs nikalta hai.
        //.sort({ createdAt: -1 }) → MongoDB hi sorting karta hai (newest first).
        const blogs = await Blog.find({ isPublish: true }).sort({ createdAt: -1 }).populate({
            path: "author",
            select: "firstName lastName photoURL"
        })
        if (!blogs) {
            return res.status(401).json({
                success: false,
                message: "Blogs not found"
            })
        }
        return res.status(200).json({
            success: true,
            //jitne bhi isPublish: true hogy ajaye gy
            blogs,
        })


    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to Published Blog'
        })
    }
}

export const togglePublishedBlog = async (req, res) => {
    try {
        //mai yahan destructuring krahi ho blogId ko direct jo route se arhi h 
        const { blogId } = req.params;
        console.log(req.query);

        const blog = await Blog.findById(blogId);
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found!"
            });
        }
        // publish status based on the query paramter
        //blog.isPublish ek boolean (true/false) hota hai.//!blog.isPublish iska ulta karega://Agar true tha → false ban jayega.//Agar false tha → true ban jayega.
        //mere model mai isPublish by default maine false rakha h toh ye bol raha h k agr false h toh true krdo or or agr true h toh false krdo 
        blog.isPublish = !blog.isPublish
        //Updated isPublish value ko database me save kar raha hai (MongoDB ke model ke through).
        await blog.save();

        //Ek conditional (ternary) operator hai.
        //Agar blog ab publish ho gaya hai → message hoga: "Published"
        //Agar unpublish ho gaya hai → "Unpublished"
        const statusMessage = blog.isPublish ? "Publish" : "Unpublish";
        return res.status(200).json({
            success: true,
            message: `Blog is ${statusMessage}`
        });

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to Update status'
        })
    }
}

export const likeBlog = async (req, res) => {
    try {
        const blogId = req.params.id
        //like krne wale ki id
        const idUserWhoLiked = req.id
        //Wo tumhare schema ka field hota hai jo kisi aur collection ke reference ko hold karta hai (usually an ObjectId with ref).
        const blog = await Blog.findById(blogId).populate({ path: 'likes' })
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not Found'
            })
        }
        //like logic started
        // Iska kaam hota hai:"likes" array ke andar agar idUserWhoLiked already nahi hai, toh usko add karo.Agar user already like kar chuka ho, toh uska ID dobara add nahi hota.
        // User ki ID database ke array (e.g. likes) mein sirf ek baar add hogi, chahe woh bar-bar like kare.
        await blog.updateOne({ $addToSet: { likes: idUserWhoLiked } });
        await blog.save();
        return res.status(200).json({
            success: true,
            message: "Blog Liked",
            blog
        })

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to Like Blog'
        })
    }
}

export const dislikeBlog = async (req, res) => {
    try {
        //like krne wale ki id
        const blogId = req.params.id;
        const idUserWhoLiked = req.id;
        const blog = await Blog.findById(blogId);
        if (!blog) {
            return res.status(404).json({ message: 'Blog not found', success: false })
        }

        //dislike logic started
        //jisne blog ko like kiya tha agr osne blog ko dislike krdia toh oska like db se nikal do
        //$pull MongoDB operator likes array se us user ki ID ko nikaal deta hai, agar wo exist karti ho.
        await blog.updateOne({ $pull: { likes: idUserWhoLiked } });
        await blog.save();

        return res.status(200).json({ message: 'Blog disliked', blog, success: true });

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to disLike Blog'
        })

    }
}

export const getMyTotalBlogLikes = async (req, res) => {
    try {
        const userId = req.id; // assuming you use authentication middleware

        // Step 1: Find all blogs authored by the logged-in user jo login ho ose apne he blog show ho
        const myBlogs = await Blog.find({ author: userId }).select("likes");

        // Step 2: Sum up the total likes
        //likes ki lenth show ho tottal likes agr nhi hn likes toh 0 show ho or initially 0 deya h 
        //Reduce ke second argument me 0 diya hai → iska matlab hai accumulator start hoga 0 se.
        //Soch lo acc ek dabba hai jisme tum total likes bhar rahi ho.
        //Har new blog ke likes aayenge → wo acc ke andar add (+) hote rahenge. 
        const totalLikes = myBlogs.reduce((acc, blog) => acc + (blog.likes?.length || 0), 0);

        res.status(200).json({
            success: true,
            //total blog kitne h 
            totalBlogs: myBlogs.length,
            //or total likes kitne h 
            totalLikes,
        });
    } catch (error) {
        console.error("Error getting total blog likes:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch total blog likes",
        });
    }
};