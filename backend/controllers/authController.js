const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(409).json({ success: false, message: "Email already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: role || 'attendee'
        });

        const savedUser = await newUser.save();

        return res.status(201).json({ success: true, message: "User registered successfully", data: savedUser });
    } catch (error) {
        return res.status(500).json({ success: false, message: "User registration failed", error: error.message });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "Invalid email" });
        }

        const verifiedPassword = await bcrypt.compare(password, user.password);

        if (!verifiedPassword) {
            return res.status(401).json({ success: false, message: "Invalid Password" });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            "your_jwt_secret_key",
            { expiresIn: "1d" }
        );

        return res.status(200).json({ success: true, message: "User logged in successfully", token, data: user });
    } catch (error) {
        return res.status(500).json({ success: false, message: "User login failed", error: error.message });
    }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.find();
        return res.status(200).json({ success: true, count: users.length, data: users });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
};

const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password, role } = req.body;

        let updateData = { name, email };
        if (role) updateData.role = role;
        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });

        if (!updatedUser) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        res.status(200).json({ success: true, message: "User updated successfully", data: updatedUser });
    } catch (err) {
        res.status(400).json({ success: false, message: "Update fail", error: err.message });
    }
};

const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        res.status(200).json({ success: true, message: "User deleted successfully", data: deletedUser });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

const forgotPassword = async (req,res) => {
    try {
        const {email} = req.body;
        const user = await User.findOne({email});
        if (!user) {
            return res.status(404).json({success: false, message: "User not register from this email"});
        }

        const resetToken = crypto.randomBytes(32).toString('hex');
        user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
        await user.save();

        const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;
        console.log('Reset link:', resetUrl);

        try {
            await sendEmail(user.email, "Reset your password", `Click this link to reset your password (valid for 15 minutes):\n${resetUrl}`);
        } catch (mailError) {
            console.log('Email not send:', mailError.message);
        }

        return res.status(200).json({success: true, message: "Reset link sent to your email"});
    } catch (error) {
        return res.status(500).json({success: false, message: "forgot password failed", error: error.message});
    }
}

const resetPassword = async (req,res) => {
    try {
        const {token} = req.params;
        const {password} = req.body;

        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: {$gt: Date.now()}
        });
        if (!user) {
            return res.status(400).json({success: false, message: "Token is invalid or expired"});
        }

        user.password = await bcrypt.hash(password, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        return res.status(200).json({success: true, message: "Password reset succcessfully"});
    } catch (error) {
        return res.status(500).json({message: error.message});
    }
};

module.exports = { registerUser, loginUser, getUsers, updateUser, deleteUser, forgotPassword, resetPassword };