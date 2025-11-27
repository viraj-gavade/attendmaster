import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Subject, AttendanceRecord } from '@/models';
import { 
  calculatePercentage, 
  calculateSafeToSkip, 
  calculateOverallStats 
} from '@/lib/attendance-utils';
import { getAuthenticatedUser, createAuthError } from '@/lib/auth-utils';

// GET /api/dashboard/summary - Get dashboard overview data
export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(createAuthError(), { status: 401 });
    }

    await connectDB();
    
    // Get all subjects for this user
    const subjects = await Subject.find({ userId: user.id }).sort({ name: 1 });
    
    // Calculate stats for each subject
    const subjectsWithStats = subjects.map(subject => {
      const percentage = calculatePercentage(subject.attendedLectures, subject.totalLectures);
      const safeToSkip = calculateSafeToSkip(subject.attendedLectures, subject.totalLectures);
      
      return {
        _id: subject._id,
        name: subject.name,
        totalLectures: subject.totalLectures,
        attendedLectures: subject.attendedLectures,
        percentage,
        safeToSkip,
        createdAt: subject.createdAt,
        updatedAt: subject.updatedAt
      };
    });

    // Calculate overall stats
    const overallStats = calculateOverallStats(subjects);

    // Get today's date range for attendance records
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    // Get today's attendance records for this user
    const todayRecords = await AttendanceRecord.find({ 
      userId: user.id, 
      date: { $gte: startOfDay, $lte: endOfDay }
    })
      .populate('subjectId', 'name')
      .sort({ createdAt: -1 });

    return NextResponse.json({ 
      success: true, 
      data: {
        subjects: subjectsWithStats,
        overall: overallStats,
        todayRecords,
        summary: {
          totalSubjects: subjects.length,
          subjectsAtRisk: subjectsWithStats.filter(s => s.percentage < 75).length,
          subjectsSafe: subjectsWithStats.filter(s => s.percentage >= 75).length,
          todayMarked: todayRecords.filter(r => r.status !== 'no-class').length
        }
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch dashboard summary' },
      { status: 500 }
    );
  }
}