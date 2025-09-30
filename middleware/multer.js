import multer from 'multer'

//multer ek Node.js ka middleware hai jo aapke Express server pe form-data (specially files like images) ko handle karne ke liye use hota hai.
//User jab koi file (e.g., image) upload karta hai, toh yeh code use server pe receive karta hai

const storage = multer.memoryStorage()
//Form field ka name="file" hona chahiye
export const singalUpload = multer({storage}).single('file')

