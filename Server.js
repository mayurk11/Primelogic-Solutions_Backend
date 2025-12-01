// Server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./db.js";
import nodemailer from "nodemailer";

dotenv.config();

const app = express();

// CORS (allow your frontend domain)
app.use(
  cors({
    origin: [
      "https://primelogicsolutions.in",
      "https://www.primelogicsolutions.in",
      "http://localhost:5173", // keep for local testing if you use Vite
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// Parse JSON body
app.use(express.json());

// Simple health route (for testing on Render)
app.get("/", (req, res) => {
  res.send("Backend is running ✅");
});

// CONTACT ROUTE
app.post("/api/contact", (req, res) => {
  console.log("Request received:", req.body);

  const { name, email, phone, service, description } = req.body;

  if (!name || !email || !phone || !service || !description) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const sql = `
    INSERT INTO contacts (name, email, phone, service_required, project_description)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(sql, [name, email, phone, service, description], (err) => {
    if (err) {
      console.log("DB error:", err);
      return res.status(500).json({ message: "Database error" });
    }

    // Nodemailer transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // for Gmail: use App Password
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // send to yourself
      replyTo: email,
      subject: `New Inquiry from ${name} (${service})`,
      text: `
Name: ${name}
Email: ${email}
Phone: ${phone}
Service: ${service}

Project Description:
${description}
      `,
    };

    transporter.sendMail(mailOptions, (error) => {
      if (error) {
        console.log("Email error:", error);
        return res.status(500).json({
          message: "Form saved but email failed",
        });
      }

      return res.status(200).json({
        message: "Form submitted & email sent!",
      });
    });
  });
});

// PORT for Render
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
