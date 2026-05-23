const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

let codes = {}; // привремено чување

// 📧 EMAIL CONFIG (стави твој email + app password)
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "redzepzenjili26@gmail.com",
        pass: "tlfnfciszphkpvvb"
    }
});

// 🔐 SEND CODE
app.post("/send-code", async (req, res) => {
    const { email, username } = req.body;

    const code = Math.floor(100000 + Math.random() * 900000);

    codes[email] = {
        code: code,
        username: username,
        expires: Date.now() + 2 * 60 * 1000 // 2 минути
    };

    try {
        await transporter.sendMail({
            from: "GameHub",
            to: email,
            subject: "Your Login Code",
            text: `Your code is: ${code}`
        });

        res.json({ success: true });
    } catch (err) {
        res.json({ success: false, error: err });
    }
});

// ✅ VERIFY CODE
app.post("/verify-code", (req, res) => {
    const { email, code } = req.body;

    if (!codes[email]) {
        return res.json({ success: false, message: "No code found" });
    }

    const data = codes[email];

    if (Date.now() > data.expires) {
        return res.json({ success: false, message: "Code expired" });
    }

    if (parseInt(code) === data.code) {
        res.json({ success: true, username: data.username });
    } else {
        res.json({ success: false, message: "Wrong code" });
    }
});

app.listen(3000, () => console.log("Server running on port 3000"));