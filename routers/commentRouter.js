import Express from 'express'
import { isAuthenticated } from '../middleware/isAuthenticated.js'
import { createComment, deleteComment, editComment, getAllCommentsOnMyBlogs, getCommentsOfPost, likeTheComment } from '../controllers/commentControllers.js'

const router = Express.Router()

//user isAuthenticated hoga to ye sab krne k liye eligible hoga 
router.post('/:id/create', isAuthenticated, createComment)
router.delete('/:id/delete', isAuthenticated, deleteComment)
router.put('/:id/edit', isAuthenticated, editComment)
router.get('/:id/comment/all', isAuthenticated, getCommentsOfPost)
router.get('/:id/like', isAuthenticated, likeTheComment)
router.get('/my-blogs/comments', isAuthenticated, getAllCommentsOnMyBlogs)



export default router;