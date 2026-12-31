import nodemailer from 'nodemailer';

export const email = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
        user: 'stripe@example.com',
        pass: 'password'
    }
})