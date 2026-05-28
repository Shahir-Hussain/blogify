import JWT from "jsonwebtoken";

const secret = process.env.JWTSECRET;

function createTokenForUser(user) {
    const payload = {
        _id: user._id,
        role: user.role,
        email: user.email,
        fullName: user.fullName,
        profileImageUrl: user.profileImageUrl
    }

    const token = JWT.sign(payload, secret);
    return token;
}

function validateToken(token){
    const payload = JWT.verify(token, secret);
    return  payload;
}

export {createTokenForUser, validateToken};