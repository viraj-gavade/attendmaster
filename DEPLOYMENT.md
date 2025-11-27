# AttendMaster - Attendance Tracking Application

## Environment Variables Setup for Production

Before deploying to Vercel, you need to set up the following environment variables:

### Required Environment Variables:

1. **NEXTAUTH_SECRET** - A random secret key for NextAuth.js
   - Generate using: `openssl rand -base64 32`
   - Example: `your-random-secret-here`

2. **NEXTAUTH_URL** - The production URL of your application
   - For Vercel: `https://your-app-name.vercel.app`
   - For custom domain: `https://yourdomain.com`

3. **MONGODB_URI** - MongoDB connection string
   - Format: `mongodb+srv://username:password@cluster.mongodb.net/attendmaster`
   - You can use MongoDB Atlas (free tier available)

### Setting up MongoDB Atlas (if you don't have it):

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas/database)
2. Create a free account and cluster
3. Create a database user
4. Add your IP to the IP Access List (or use 0.0.0.0/0 for all IPs)
5. Get your connection string

### Setting Environment Variables in Vercel:

1. Go to your Vercel dashboard
2. Select your project
3. Go to Settings → Environment Variables
4. Add each variable:
   - `NEXTAUTH_SECRET`: your-generated-secret
   - `NEXTAUTH_URL`: https://your-app-name.vercel.app
   - `MONGODB_URI`: your-mongodb-connection-string

## Deployment Steps:

1. Push your code to GitHub
2. Connect your GitHub repository to Vercel
3. Set the environment variables as described above
4. Deploy!

## Features:
- User authentication with NextAuth.js
- MongoDB database integration
- Multiple attendance records per day
- Real-time calculations
- Responsive design
- Individual record deletion