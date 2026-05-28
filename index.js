import "dotenv/config";

import dns from "dns";
import path from "path";
import express from "express";
import mongoose from "mongoose";
import Blog from "./models/Blog.js";
import userRoute from "./routes/user.js";
import blogRoute from "./routes/blog.js";
import cookieParser from "cookie-parser";
import checkForAuthenticationCookie from "./middlewares/authentication.js";

dns.setServers(["1.1.1.1", "8.8.8.8"]);

const app = express();
const PORT = process.env.PORT;

const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URL)
    .then(e => console.log("MongoDB Connected"));
};
connectDB();

app.set("view engine", "ejs");
app.set("views", path.resolve("./views"));

app.use(express.urlencoded({extended: false}));
app.use(cookieParser());
app.use(checkForAuthenticationCookie("token"));
app.use(express.static(path.resolve("./public")));

app.get("/", async (req, res) => {
    const allBlogs = await Blog.find({}).sort({"createdAt": -1}).populate("createdBy");
    return res.render("home", {user: req.user, blogs: allBlogs});
}); 

app.use("/user", userRoute);
app.use("/blog", blogRoute);

app.listen(PORT, () => console.log(`Server started at Port: ${PORT}`));