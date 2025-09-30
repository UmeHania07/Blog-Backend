import { USER } from "../models/userModel.js";
import bcrypt from "bcryptjs"
import jwt from 'jsonwebtoken'
import getDataUri from "../utlis/dataUri.js";
import cloudinary from "../utlis/cloudinary.js";

export const userRegisteration = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;
        if (!firstName || !lastName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please Filled All fields'
            })
        }
        //Ye ek Regular Expression (RegEx) hai jo email addresses ko validate karne ke liye use hota hai.
        //Yeh check karta hai ke user ne jo email input kiya hai, kya wo valid format mein hai ya nahi — jese:
        const emailregex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailregex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email"
            })
        }
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be atleast 6 characters "
            })
        }
        const existingUserByEmail = await USER.findOne({ email: email })
        if (existingUserByEmail) {
            return res.status(400).json({
                success: false,
                message: 'Email already existed'
            })
        }
        // Aapko passwordHash pehle banana chahiye, aur phir usse DB mein save karna chahiye.
        //Ye hashed password DB mein save kiya jata hai — asli password nahi.
        const passwordHash = await bcrypt.hash(password, 10)

        await USER.create({
            firstName,
            lastName,
            email,
            password: passwordHash

        })
        return res.status(201).json({
            success: true,
            message: 'Account Created Successfully.'
        })

    } catch (error) {

        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to register'
        })
    }
}

export const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Login Failed Try Again."
            })
        }
        const user = await USER.findOne({ email })
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "User not found"
            })
        }
        const isPasswordValid = await bcrypt.compare(password, user.password)
        if (!isPasswordValid) {
            return res.status(400).json({
                success: false,
                message: "Incorrect password"
            })
        }
        const token = await jwt.sign({ userId: user._id }, process.env.SECRET_KEY, { expiresIn: '1d' })
        //userId: user._id – Token ke andar user ka ID save ho raha hai.
        // process.env.SECRET_KEY – Token ko sign karne ke liye secret key use ho rahi hai (jo .env file mein hoti hai).
        // expiresIn: '1d' – Token 1 din ke liye valid rahega.
        //Toh yeh browser ko bolta hai ke yeh cookie sirf HTTP request/response ke zariye access ho sakti hai — koi JavaScript (ya Postman) ise directly "read" nahi kar sakti.
        return res.status(200).cookie("token", token, {
            maxAge: 1 * 24 * 60 * 60 * 1000, // 1 day
            httpOnly: true,                   // fixed typo
            sameSite: 'None',                 // cross-site cookie
            secure: true                       // required for 'None' on HTTPS
        })
            .json({
                success: true,
                message: `Welcome Back ${user.firstName}`,
                user
            });

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to Login'
        })
    }
}

export const userLogout = async (_, res) => {
    try {
        //"" (empty string): Token ko empty kar diya, yani remove kar diya{ maxAge: 0 }: Cookie ki expiry time zero kar di, matlab abhi ke abhi expire kar do
        //User ko logout karna by deleting the token cookie
        return res.status(200).cookie("token", "", { maxAge: 0 }).json({
            success: true,
            message: "LogOut Successfully"
        })
    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to LogOut'
        })
    }
}

export const updateProfile = async (req, res) => {
    try {
        const userId = req.id;
        const { firstName, lastName, occupation, bio, instagram, linkedin, facebook, twitter } = req.body;
        const file = req.file;

        const user = await USER.findById(userId).select('-password');
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User Not Found.'
            });
        }

        // file upload safe check
        // Yahan pehle check hota hai ki file hai ya nahi.
        //Agar user ne image upload nahi ki to file-related code skip ho jayega.
        //Sirf text fields (facebook, bio, etc.) update ho jayenge.
        //Error avoid ho gaya.
        // Pehla version → risky hai, har baar file expect karta hai. Agar image na bheji jaye to crash hoga.
        //Dusra version → safe hai, optional file upload handle karta hai. Agar file ho tabhi Cloudinary pe bhejta hai.
        if (file) {
            const fileUri = getDataUri(file);
            const cloudResponse = await cloudinary.uploader.upload(fileUri);
            user.photoURL = cloudResponse.secure_url;
        }

        // update text fields
        if (firstName) user.firstName = firstName;
        if (lastName) user.lastName = lastName;
        if (occupation) user.occupation = occupation;
        if (instagram) user.instagram = instagram;
        if (facebook) user.facebook = facebook;
        if (linkedin) user.linkedin = linkedin;
        if (twitter) user.twitter = twitter;
        if (bio) user.bio = bio;

        await user.save();
        return res.status(200).json({
            success: true,
            message: 'Profile Updated Successfully',
            user
        });
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to updateProfile'
        });
    }
};

// export const updateProfile = async (req, res) => {
//     try {
//         //ye middleware ka h req.id ismai mujy direct usr ka ID mil raha h 

//         const userId = req.id
//         const { firstName, lastName, occupation, bio, instagram, linkedin, facebook, twitter } = req.body
//         const file = req.file
//         //file img name h jo form se ayi gi 
//         // Multer = file ko pakadna (req.file banana).
//         //getDataUri = file ko base64 DataURI string me convert karna (Cloudinary ke liye).
//         const fileUri = getDataUri(file)
//         let cloudResponse = await cloudinary.uploader.upload(fileUri)
//         // console.log(cloudResponse)
//         //Jab user ka data frontend pe bhejna ho (e.g., profile update ya get), toh aap password jaise sensitive fields ko nahi bhejna chahte.
//         const user = await USER.findById(userId).select('-password')
//         if (!user) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'User Not Found.'
//             })
//         }

//         //update data
//         //agr user jis field mai hoga database mai woh value save hojaye gi
//         if (firstName) user.firstName = firstName
//         if (lastName) user.lastName = lastName
//         if (occupation) user.occupation = occupation
//         if (instagram) user.instagram = instagram
//         if (facebook) user.facebook = facebook
//         if (linkedin) user.linkedin = linkedin
//         if (twitter) user.twitter = twitter
//         if (bio) user.bio = bio
//         if (file) user.photoURL = cloudResponse.secure_url

//         await user.save()
//         return res.status(200).json({
//             success: true,
//             message: ' Profile Updated Successfully ',
//             user
//         })
//     } catch (error) {
//         console.log(error.message)
//         return res.status(500).json({
//             success: false,
//             message: 'Failed to updateProfile'
//         })
//     }
// }

//ise mai PopularAuthor component mai use krahi hu 
export const getAllUsers = async (_, res) => {
    try {
        const users = await USER.find().select('-password')
        res.status(200).json({
            success: true,
            message: "Fetched All Users",
            total: users.length,
            users
        })

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({
            success: false,
            message: 'Failed to getAllUsers'
        })
    }
}