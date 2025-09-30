import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv'


//.env file ke andar likhi environment variables Toh ab tum ye sab variables access kar sakti ho:
//Agar tumhare env variable pehle se Node.js ko pata hai,to dotenv se load karne ki zarurat nahi padti.
dotenv.config()

//Cloudinary ek online image & video storage service hai — jahan tum pictures ya videos ko upload, store, optimize, aur serve (URL ke zariye) kar sakti ho
// Tum upload karti ho ek profile picture, toh:
// Image Cloudinary ko milti hai
// Cloudinary usko store karta hai
// Tumhe uska URL milta hai
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.API_SECRET,

})

export default cloudinary 
