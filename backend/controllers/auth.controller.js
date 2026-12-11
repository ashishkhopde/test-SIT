import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { generateToken, hashToken } from '../utils/token.js';

const isProduction =
    process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);

const baseCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
};

const setAuthCookies = (res, accessToken, refreshToken) => {
    res.cookie('accessToken', accessToken, {
        ...baseCookieOptions,
        maxAge: 15 * 60 * 1000,
    });
    res.cookie('refreshToken', refreshToken, {
        ...baseCookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
};

export const checkUser = async (req, res) => {
    const user = await User.findById(req.user.id).select('username email');
    if (!user) {
        return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ user });
};

export const register = async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({ username, email, password: hashedPassword });

        const { accessToken, refreshToken } = generateToken(newUser);
        newUser.refreshTokenHash = hashToken(refreshToken);
        await newUser.save();
        setAuthCookies(res, accessToken, refreshToken);

        res.status(201).json({ message: 'User registered successfully' });

    } catch (error) {
        res.status(500).json({ message: 'Error registering user' });
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
    }

    try {
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const { accessToken, refreshToken } = generateToken(user);
        user.refreshTokenHash = hashToken(refreshToken);
        await user.save();
        setAuthCookies(res, accessToken, refreshToken);
        res.status(200).json({ message: 'Login successful' });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in' });
    }
}

export const refresh = async (req, res) => {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
        return res.status(401).json({ message: 'Refresh token is required' });
    }

    try {
        const user = await User.findOne({ refreshTokenHash: hashToken(refreshToken) });
        if (!user) {
            return res.status(401).json({ message: 'Invalid refresh token' });
        }

        const tokens = generateToken(user);
        user.refreshTokenHash = hashToken(tokens.refreshToken);
        await user.save();
        setAuthCookies(res, tokens.accessToken, tokens.refreshToken);

        return res.status(200).json({ message: 'Access token refreshed' });
    } catch (error) {
        return res.status(500).json({ message: 'Error refreshing access token' });
    }
};

export const logout = async (req, res) => {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
        return res.status(400).json({ message: 'Refresh token is required' });
    }

    const hashedToken = hashToken(refreshToken);
    const user = await User.findOne({ refreshTokenHash: hashedToken });
    if (!user) {
        return res.status(400).json({ message: 'Invalid refresh token' });
    }

    user.refreshTokenHash = null;
    await user.save();

    res.clearCookie('accessToken', baseCookieOptions);
    res.clearCookie('refreshToken', baseCookieOptions);
    res.status(200).json({ message: 'Logout successful' });
}
