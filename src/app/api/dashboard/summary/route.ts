import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Subject, AttendanceRecord } from '@/models';
import { 
  calculatePercentage, 
  calculateSafeToSkip, 
  calculateOverallStats 
} from '@/lib/attendance-utils';
import { getAuthenticatedUser, createAuthError } from '@/lib/auth-utils';

function addCorsHeaders(response: NextResponse) {
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return response;
}

export async function OPTIONS(request: NextRequest) {
  return addCorsHeaders(new NextResponse(null, { status: 200 }));
}

// GET /api/dashboard/summary - Get dashboard overview data
export async function GET(request: NextRequest) {
  try {
    console.log('Dashboard API call started');
    const user = await getAuthenticatedUser(request);
    if (!user) {
      console.log('Dashboard: No authenticated user');
      return addCorsHeaders(NextResponse.json(createAuthError(), { status: 401 }));
    }

    console.log('Dashboard: User authenticated:', user.id);
    await connectDB();
    
    // Get all subjects for this user
    const subjects = await Subject.find({ userId: user.id }).sort({ name: 1 });
    console.log('Dashboard: Found subjects:', subjects.length);
    
    // Calculate stats for each subject
    const subjectsWithStats = subjects.map(subject => {
      const percentage = calculatePercentage(subject.attendedLectures, subject.totalLectures);
      const safeToSkip = calculateSafeToSkip(subject.attendedLectures, subject.totalLectures);
      
      return {
        _id: subject._id.toString(),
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

    // Convert ObjectId to string for JSON serialization
    const serializedRecords = todayRecords.map(record => ({
      _id: record._id.toString(),
      userId: record.userId.toString(),
      subjectId: record.subjectId,
      date: record.date,
      status: record.status,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt
    }));

    const responseData = {
      subjects: subjectsWithStats,
      overall: overallStats,
      todayRecords: serializedRecords,
      summary: {
        totalSubjects: subjects.length,
        subjectsAtRisk: subjectsWithStats.filter(s => s.percentage < 75).length,
        subjectsSafe: subjectsWithStats.filter(s => s.percentage >= 75).length,
        todayMarked: serializedRecords.filter(r => r.status !== 'no-class').length
      }
    };

    console.log('Dashboard: Returning response with', subjects.length, 'subjects');
    const response = NextResponse.json({ 
      success: true, 
      data: responseData
    });
    return addCorsHeaders(response);
  } catch (error) {
    console.error('Error fetching dashboard summary:', error);
    const response = NextResponse.json(
      { success: false, error: 'Failed to fetch dashboard summary' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}