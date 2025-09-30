import Express from 'express'
import { createBlog, deleteBlog, dislikeBlog, getMyTotalBlogLikes, getOwnBlogs, getPublishedBlog, likeBlog, togglePublishedBlog, updateBlog } from '../controllers/blogControllers.js'
import { isAuthenticated } from '../middleware/isAuthenticated.js'
import { singalUpload } from '../middleware/multer.js'


const router = Express.Router()

//user agr authenticated hoga toh he blog create kre ga 
router.post('/', isAuthenticated, createBlog)
// /:blogId ko mai req.params.blogId se le rahi ho singalUpload or ye picture k liye h 
router.put('/:blogId', isAuthenticated, singalUpload, updateBlog)
router.get('/get-own-blogs', isAuthenticated, getOwnBlogs)
router.delete('/delete/:id', isAuthenticated, deleteBlog)
// ye like dislike mai frontend se ly rahi hu URL is api mai 
router.get('/:id/like', isAuthenticated, likeBlog)
router.get('/:id/dislike', isAuthenticated, dislikeBlog)
router.get('/my-blogs/likes', isAuthenticated, getMyTotalBlogLikes)
router.get('/get-published-blogs', getPublishedBlog)
//chota mota update k liye hum patch use krty hn 
router.patch('/:blogId', togglePublishedBlog)





export default router