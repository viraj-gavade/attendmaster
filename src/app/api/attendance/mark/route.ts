import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Subject, AttendanceRecord } from '@/models';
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

// POST /api/attendance/mark - Mark attendance (allows multiple per day)
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return addCorsHeaders(NextResponse.json(createAuthError(), { status: 401 }));
    }

    await connectDB();
    const body = await request.json();
    
    const { subjectId, status } = body;
    
    if (!subjectId) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Subject ID is required' },
        { status: 400 }
      ));
    }

    if (!status || !['present', 'absent', 'no-class'].includes(status)) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Valid status is required (present, absent, no-class)' },
        { status: 400 }
      ));
    }

    // Check if subject exists and belongs to the user
    const subject = await Subject.findOne({ _id: subjectId, userId: user.id });
    if (!subject) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Subject not found' },
        { status: 404 }
      ));
    }

    // Always create a new attendance record (allows multiple per day)
    const attendanceRecord = new AttendanceRecord({
      userId: user.id,
      subjectId,
      date: new Date(), // Store exact timestamp for multiple entries
      status
    });
    await attendanceRecord.save();

    // Update subject counters based on status
    let totalLecturesDelta = 0;
    let attendedLecturesDelta = 0;

    if (status === 'present') {
      totalLecturesDelta = 1;
      attendedLecturesDelta = 1;
    } else if (status === 'absent') {
      totalLecturesDelta = 1;
      attendedLecturesDelta = 0;
    }
    // 'no-class' doesn't affect lecture counters

    // Update the subject with incremental changes
    const updatedSubject = await Subject.findOneAndUpdate(
      { _id: subjectId, userId: user.id },
      {
        $inc: {
          totalLectures: totalLecturesDelta,
          attendedLectures: attendedLecturesDelta
        }
      },
      { new: true }
    );

    console.log(`Attendance marked: Subject ${updatedSubject.name}, Status: ${status}, Total: ${updatedSubject.totalLectures}, Attended: ${updatedSubject.attendedLectures}`);

    const serializedAttendanceRecord = {
      _id: attendanceRecord._id.toString(),
      userId: attendanceRecord.userId.toString(),
      subjectId: attendanceRecord.subjectId.toString(),
      date: attendanceRecord.date,
      status: attendanceRecord.status,
      createdAt: attendanceRecord.createdAt,
      updatedAt: attendanceRecord.updatedAt
    };

    const serializedSubject = {
      _id: updatedSubject._id.toString(),
      userId: updatedSubject.userId.toString(),
      name: updatedSubject.name,
      totalLectures: updatedSubject.totalLectures,
      attendedLectures: updatedSubject.attendedLectures,
      createdAt: updatedSubject.createdAt,
      updatedAt: updatedSubject.updatedAt
    };

    const response = NextResponse.json({ 
      success: true, 
      data: {
        attendanceRecord: serializedAttendanceRecord,
        subject: serializedSubject,
        wasUpdated: false // Always creating new record
      }
    });
    return addCorsHeaders(response);
  } catch (error) {
    console.error('Error marking attendance:', error);
    const response = NextResponse.json(
      { success: false, error: 'Failed to mark attendance' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}

// DELETE /api/attendance/mark - Delete a specific attendance record
export async function DELETE(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return addCorsHeaders(NextResponse.json(createAuthError(), { status: 401 }));
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const recordId = searchParams.get('recordId');

    if (!recordId) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Record ID is required' },
        { status: 400 }
      ));
    }

    // Find the attendance record
    const attendanceRecord = await AttendanceRecord.findOne({ 
      _id: recordId, 
      userId: user.id 
    });

    if (!attendanceRecord) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Attendance record not found' },
        { status: 404 }
      ));
    }

    // Find the subject
    const subject = await Subject.findOne({ 
      _id: attendanceRecord.subjectId, 
      userId: user.id 
    });

    if (!subject) {
      return addCorsHeaders(NextResponse.json(
        { success: false, error: 'Subject not found' },
        { status: 404 }
      ));
    }

    // Reverse the attendance record effects
    if (attendanceRecord.status === 'present') {
      subject.totalLectures -= 1;
      subject.attendedLectures -= 1;
    } else if (attendanceRecord.status === 'absent') {
      subject.totalLectures -= 1;
    }
    // For 'no-class', no changes needed

    // Delete the attendance record
    await AttendanceRecord.findByIdAndDelete(recordId);

    // Save the updated subject
    await subject.save();

    const response = NextResponse.json({
      success: true,
      data: {
        subject,
        deletedRecordId: recordId
      }
    });
    return addCorsHeaders(response);
  } catch (error) {
    console.error('Error deleting attendance record:', error);
    const response = NextResponse.json(
      { success: false, error: 'Failed to delete attendance record' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}

// GET /api/attendance/mark - Get today's attendance records
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) {
      return addCorsHeaders(NextResponse.json(createAuthError(), { status: 401 }));
    }

    await connectDB();
    
    // Get today's date range (start and end of day)
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    // Get all attendance records for today for this user with subject details
    const records = await AttendanceRecord.find({ 
      userId: user.id, 
      date: { $gte: startOfDay, $lte: endOfDay }
    })
      .populate('subjectId', 'name')
      .sort({ createdAt: -1 });

    // Convert ObjectId to string for JSON serialization
    const serializedRecords = records.map(record => ({
      _id: record._id.toString(),
      userId: record.userId.toString(),
      subjectId: record.subjectId,
      date: record.date,
      status: record.status,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt
    }));

    const response = NextResponse.json({ 
      success: true, 
      data: serializedRecords 
    });
    return addCorsHeaders(response);
  } catch (error) {
    console.error('Error fetching today\'s attendance:', error);
    const response = NextResponse.json(
      { success: false, error: 'Failed to fetch today\'s attendance' },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}