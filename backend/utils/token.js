import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const generateToken = (user) => {
    const accessToken = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: '15m' }
    );

    const refreshToken = crypto.randomBytes(64).toString("hex");

    return { accessToken, refreshToken };
}

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export { generateToken, hashToken };