# SpendWise

I built SpendWise to manage personal expenses with secure accounts, premium features, and cloud-based data storage. It uses MongoDB Atlas, Razorpay, SendGrid, and AWS S3.

## Features

- User signup and login with hashed passwords and JWT authentication.
- Add, view, delete, filter, and paginate personal expenses.
- Reset passwords by email through SendGrid.
- Purchase premium membership with Razorpay.
- Premium leaderboard and CSV expense downloads using AWS S3.

## Built with

Node.js, Express, MongoDB, Mongoose, HTML, CSS, JavaScript, Axios, Razorpay, SendGrid, and AWS S3.

## Run locally

1. Install Node.js and configure a MongoDB database in Atlas or locally.
2. Add `MONGODB_URI`, `JWT_SECRET`, and any integration credentials to `.env`. Keep `.env` private.
3. Run `npm install`, then `npm start`.
4. Open `http://localhost:3000`.

SendGrid, Razorpay, and AWS S3 features require their respective credentials and service setup.
