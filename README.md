# AttendMaster - Personal Attendance Tracker

A comprehensive web application for tracking class attendance, maintaining academic performance, and managing your educational progress.

## 🎯 Features

### Core Functionality
- **Dashboard Overview**: Real-time attendance statistics across all subjects
- **Subject Management**: Add subjects with current attendance state
- **Daily Attendance Marking**: Mark present/absent/no-class for each subject
- **Smart Calculations**: Automatic percentage and safe-to-skip calculations
- **Color-coded Status**: Visual indicators for attendance health

### Key Capabilities
- ✅ Track overall and per-subject attendance percentages
- ✅ Calculate how many classes you can safely skip
- ✅ Set initial attendance state for existing subjects
- ✅ Real-time updates when marking attendance
- ✅ Responsive design for desktop and mobile
- ✅ Clean, intuitive user interface

## 🛠️ Tech Stack

- **Frontend**: Next.js 14+ (App Router), React 19, TailwindCSS
- **Backend**: Next.js API Routes
- **Database**: MongoDB with Mongoose
- **Language**: TypeScript
- **Styling**: TailwindCSS with custom components

## 📋 Prerequisites

Before running this project, make sure you have:

- Node.js (version 18 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Navigate to your project directory
cd "d:\\Attendance Mater\\attendmaster"

# Install dependencies
npm install
```

### 2. Set Up Environment Variables

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/attendmaster
```

**For MongoDB Atlas (cloud):**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/attendmaster
```

### 3. Set Up MongoDB

**Option A: Local MongoDB**
1. Install MongoDB Community Edition
2. Start MongoDB service
3. The app will create the database automatically

**Option B: MongoDB Atlas (Cloud)**
1. Create a free MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Update the `MONGODB_URI` in `.env.local`

### 4. Run the Application

```bash
# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📱 Usage Guide

### Getting Started

1. **Add Your First Subject**
   - Click "Add Subject" from the dashboard
   - Enter subject name (e.g., "Database Management System")
   - Set total lectures already completed (e.g., 23)
   - Set lectures you've attended (e.g., 18)
   - Click "Add Subject"

2. **Mark Daily Attendance**
   - Navigate to the "Today" page
   - For each subject, choose:
     - **Present**: You attended (total +1, attended +1)
     - **Absent**: Class happened, you missed it (total +1)
     - **No Class**: No class was scheduled (no changes)

3. **Monitor Your Progress**
   - View the Dashboard for overall statistics
   - Check individual subject percentages
   - See how many classes you can safely skip
   - Track attendance trends over time

### Understanding the Calculations

**Attendance Percentage**: `(Attended Lectures / Total Lectures) × 100`

**Safe to Skip**: `floor(Attended / 0.75) - Total`
- This calculates how many classes you can miss while maintaining 75% attendance

**Color Coding**:
- 🟢 Green: ≥75% (Safe)
- 🟡 Yellow: 60-75% (Caution)
- 🔴 Red: <60% (At Risk)

## 🗂️ Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── subjects/      # Subject CRUD operations
│   │   ├── attendance/    # Attendance marking
│   │   └── dashboard/     # Dashboard data
│   ├── subjects/          # Subject management pages
│   ├── today/            # Daily attendance marking
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Dashboard page
├── components/            # Reusable UI components
├── lib/                  # Utility libraries
└── models/               # Database schemas
```

## 🔧 API Endpoints

### Subjects
- `GET /api/subjects` - Get all subjects
- `POST /api/subjects` - Create new subject
- `GET /api/subjects/[id]` - Get specific subject
- `PUT /api/subjects/[id]` - Update subject
- `DELETE /api/subjects/[id]` - Delete subject

### Attendance
- `POST /api/attendance/mark` - Mark today's attendance
- `GET /api/attendance/mark` - Get today's records

### Dashboard
- `GET /api/dashboard/summary` - Get dashboard overview

## 🧪 Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Format code
npm run format
```

## 🚢 Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

**Happy attendance tracking! 📚✨**
