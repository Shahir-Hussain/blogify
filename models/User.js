import {Error, Schema, model} from "mongoose";
import {createHmac, randomBytes} from "crypto";
import { createTokenForUser } from "../services/authentication.js";

const UserSchema = new Schema({
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true 
    },
    salt: {
        type: String,
    },
    password: {
        type: String,
        required: true
    },
    profileImageURL: {
        type: String,
        default: "/images/defaultProfilePic.jpg"
    },
    role: {
        type: String,
        enum : ["USER", "ADMIN"],
        default: "USER"
    }
}, {timestamps: true})

UserSchema.pre("save", function (){
    const user = this;
    
    if (!user.isModified("password")) return;
    
    const salt = randomBytes(16).toString();
    
    const hashedPassword = createHmac("sha256", salt)
    .update(user.password)
    .digest("hex");

    this.salt = salt;
    this.password = hashedPassword;

    
})

UserSchema.static("matchPasswordAndGenerateToken", async function(email, password){
    const user = await this.findOne({email});
    if(!user) throw new Error("User Not Found!");

    const newHash = createHmac("sha256", user.salt)
    .update(password)
    .digest("hex");

    if (user.password !== newHash) throw new Error("Incorrect Password")

    return createTokenForUser(user);
});

const User =  model("user", UserSchema);
export default User;