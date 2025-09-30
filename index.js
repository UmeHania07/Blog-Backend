import express from "express";
import dotenv from "dotenv";
import connectionDB from "./database/db.js";
import userRouter from "./routers/userRouter.js";
import blogRouter from "./routers/blogRouter.js";
import commentRouter from "./routers/commentRouter.js";
import cors from "cors";
import cookieParser from "cookie-parser";

dotenv.config();
const app = express();

// Middlewares
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "https://infinitblog-write.netlify.app",
    credentials: true,
  })
);

// Routers
app.use("/api/v1/user", userRouter);
app.use("/api/v1/blog", blogRouter);
app.use("/api/v1/comment", commentRouter);

// ✅ Test route
app.get("/", (req, res) => {
  res.send("🚀 Backend is running and MongoDB is Connected!");
});

// DB connect
connectionDB();

// ✅ Yaha export karo, listen mat likho
export default app;






// import express from 'express'
// import dotenv from 'dotenv'
// import connectionDB from './database/db.js'
// import userRouter from './routers/userRouter.js'
// import blogRouter from './routers/blogRouter.js'
// import commentRouter from './routers/commentRouter.js'
// import cors from 'cors'
// import cookieParser from 'cookie-parser'
// import path from 'path'

// dotenv.config()
// const app = express()


//default middleware

// app.use(express.json());
//iska kaam h request body ko JSON mai parse karna.
//Agar frontend se tum axios.post("/api", {name:"hania"}) bhejti ho toh voh data backend mai "req.body" mai milega, warna undefined aata.

//app.use(cookieParser());
//iska kaam h browser cookies ko read/write karna.
//Frontend jab token ya koi data cookie mai bhejta h, to backend mai req.cookies.token se direct access mil jata.
//Agar ye na ho toh manually parse karna padta.

// app.use(express.urlencoded({ extended: true }));
//iska use hota h jab form-data bhejte ho (jaise HTML form submit karke).
//Ye application/x-www-form-urlencoded type ka data ko parse karke req.body mai available kar deta.

// app.use(express.json());
// app.use(cookieParser())
// app.use(express.urlencoded({ extended: true }));
// app.use(cors({
    //ye frontend ka address h
//     origin:
//     "http://localhost:5173/",
//     credentials: true
// }))

// C:\Users\jcs laptops\OneDrive\Desktop\Blog>
//ye mujy meri project ka absolute path deta h 

// const _dirname = path.resolve()


//Agar .env file me PORT=8000 diya hua hai to usko use karo,
//warna default 3000 use kar lo.
//process.env.PORT || 3000 ka matlab hai:
//"Agar koi environment ya .env se port milta hai, usko use karo,
//warna 3000 pe kaam chalu rakho."

// const PORT = process.env.PORT || 3000

// app.use('/api/v1/user', userRouter);
// app.use('/api/v1/blog', blogRouter);
// app.use('/api/v1/comment', commentRouter);

// maine path deya h frontend ka jo frontend mai dist h ye dist jab bane ga jab mai npm run build kro gi
// express.static(...) → build folder ke assets/static file serve karne ke liye.
// app.get("*", ...) → SPA routing handle karne ke liye (React Router jese).
// Express index.html bhej dega → React khud samajh lega /dashboard render karna hai.
// * → fallback route hai.
// Purpose → ensure karna ki har unknown route bhi React app ko hi load kare instead of 404.

// app.use(express.static(path.join(_dirname, "/frontend/dist")))

// app.get("/*", (_, res) => {
//     res.sendFile(path.resolve(_dirname, "frontend", "dist", "index.html"))
// })


// app.listen(PORT, () => {
//     connectionDB()
//     console.log(`Server Started At PORT ${PORT}`)
// })

//package.json mai dev tum khud terminal khol ke npm run dev chalati ho → nodemon changes detect karke restart karega.
//package.json mai start wo automatically npm start run karega (kyunki deployment services hamesha start command ko production ke liye use karti hain).