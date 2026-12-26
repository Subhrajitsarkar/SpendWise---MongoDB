const uuid = require('uuid');
const sgMail = require('@sendgrid/mail');
const bcrypt = require('bcrypt');
const User = require('../models/userModel');
const Forgotpassword = require('../models/forgotpassword');

const forgotpassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (user) {
            const id = uuid.v4();
            const forgotPassword = new Forgotpassword({
                _id: id,
                active: true,
                expiresby: new Date(Date.now() + 3600000),
                userId: user._id,
            });
            await forgotPassword.save();

            sgMail.setApiKey(process.env.SENDGRID_API_KEY);
            const msg = {
                to: email,
                from: process.env.SENDGRID_FROM_EMAIL,
                subject: 'Reset Password',
                html: `<a href="${process.env.APP_URL}/password/resetpassword/${id}">Reset password</a>`,
            };
            await sgMail.send(msg);

            return res.status(200).json({ message: 'Link to reset password sent to your mail', success: true });
        } else {
            return res.status(404).json({ message: 'User does not exist', success: false });
        }
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: err.message, success: false });
    }
};

const resetpassword = async (req, res) => {
    const id = req.params.id;
    try {
        const forgotpasswordrequest = await Forgotpassword.findOne({ _id: id, active: true });
        if (!forgotpasswordrequest) {
            return res.status(400).send('Invalid or expired reset password link');
        }

        if (new Date() > forgotpasswordrequest.expiresby) {
            return res.status(400).send('Reset password link has expired');
        }

        res.status(200).send(`
            <html>
                <form action="/password/updatepassword/${id}" method="POST">
                    <label for="newpassword">Enter New Password</label>
                    <input name="newpassword" type="password" required></input>
                    <button>Reset Password</button>
                </form>
            </html>
        `);
    } catch (error) {
        console.error(error);
        res.status(500).send('Internal server error');
    }
};

const updatepassword = async (req, res) => {
    try {
        const { newpassword } = req.body;
        const { resetpasswordid } = req.params;

        if (!newpassword || newpassword.trim().length === 0) {
            return res.status(400).json({ error: 'New password is required', success: false });
        }

        const resetpasswordrequest = await Forgotpassword.findOneAndUpdate(
            { _id: resetpasswordid, active: true, expiresby: { $gt: new Date() } },
            { $set: { active: false } },
            { new: false }
        );
        if (!resetpasswordrequest) {
            return res.status(400).json({ error: 'Invalid reset password request', success: false });
        }

        const user = await User.findOne({ _id: resetpasswordrequest.userId });
        if (!user) {
            return res.status(404).json({ error: 'User not found', success: false });
        }

        user.password = await bcrypt.hash(newpassword, 10);
        await user.save();

        return res.status(201).json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error.message, success: false });
    }
};

module.exports = {
    forgotpassword,
    updatepassword,
    resetpassword,
};