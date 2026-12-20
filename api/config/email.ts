import nodemailer from 'nodemailer';

export const email = nodemailer.createTransport({
    host: 'host.docker.internal',
    port: 1025,
    secure: false,
    auth: {
        user: 'stripe@example.com',
        pass: 'password'
    }
})