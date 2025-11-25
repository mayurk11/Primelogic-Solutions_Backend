import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import db from "./db.js";
import nodemailer from "nodemailer";   // <-- added

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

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
      console.log(err);
      return res.status(500).json({ message: "Database error" });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      replyTo: email,
      subject: `New Inquiry from ${name}`,
      text: description,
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

// Start server
app.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`)
);
