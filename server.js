const express = require('express');
const fetch = require('node-fetch'); // npm install node-fetch
const nodemailer = require('nodemailer');
const app = express();
const cors = require('cors');
app.use(express.json());
app.use(cors());

const KINDLE_EMAIL = process.env.KINDLE_EMAIL;
const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, // true for 465, false for 587
  auth: {
    user: GMAIL_USER,
    pass: GMAIL_APP_PASSWORD
  }
});

app.post('/sendUrl', async (req, res) => {
  const { url, filename } = req.body;
  if (!url || !filename) return res.status(400).send("Missing URL or filename");

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to fetch EPUB: ${response.status}`);
    const buffer = await response.buffer();

    await transporter.sendMail({
      from: GMAIL_USER,
      to: KINDLE_EMAIL,
      subject: "Kindle EPUB",
      text: "Here is your EPUB for Kindle",
      attachments: [{ filename, content: buffer }]
    });

    res.send("EPUB sent to Kindle via Node.js!");
  } catch (err) {
    console.error(err);
    res.status(500).send("Failed to fetch/send EPUB");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


