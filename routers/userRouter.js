import Express from 'express'
import { userRegisteration, userLogin, userLogout, updateProfile, getAllUsers } from '../controllers/userControllers.js'
import { isAuthenticated } from '../middleware/isAuthenticated.js'
import { singalUpload } from '../middleware/multer.js'

const router = Express.Router()

router.post('/register', userRegisteration)
router.post('/login', userLogin)
router.get('/logout', userLogout)
router.put('/profile/update', isAuthenticated, singalUpload, updateProfile)
router.get('/get-all-users', getAllUsers)





export default router;