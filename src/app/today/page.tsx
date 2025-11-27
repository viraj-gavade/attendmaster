'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import TodaySubjectRow from '@/components/TodaySubjectRow';
import { LoadingCard } from '@/components/LoadingSpinner';

interface Subject {
  _id: string;
  name: string;
  totalLectures: number;
  attendedLectures: number;
  percentage: number;
  safeToSkip: number;
}

interface AttendanceRecord {
  _id: string;
  subjectId: string;
  status: 'present' | 'absent' | 'no-class';
  date: string;
}

export default function TodayPage() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [todayRecords, setTodayRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch subjects and today's records in parallel
      const [subjectsResponse, recordsResponse] = await Promise.all([
        fetch('/api/subjects'),
        fetch('/api/attendance/mark')
      ]);

      const subjectsResult = await subjectsResponse.json();
      const recordsResult = await recordsResponse.json();

      if (subjectsResult.success) {
        // Calculate stats for each subject
        const subjectsWithStats = subjectsResult.data.map((subject: any) => {
          const percentage = subject.totalLectures === 0 ? 0 : 
            Math.round((subject.attendedLectures / subject.totalLectures) * 1000) / 10;
          const safeToSkip = percentage < 75 ? 0 : 
            Math.max(0, Math.floor(subject.attendedLectures / 0.75) - subject.totalLectures);
          
          return {
            ...subject,
            percentage,
            safeToSkip
          };
        });
        setSubjects(subjectsWithStats);
      } else {
        setError(subjectsResult.error || 'Failed to fetch subjects');
      }

      if (recordsResult.success) {
        setTodayRecords(recordsResult.data);
      }
    } catch (err) {
      setError('Failed to fetch data');
      console.error('Today page fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (subjectId: string, status: 'present' | 'absent' | 'no-class') => {
    try {
      const response = await fetch('/api/attendance/mark', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subjectId,
          status
        })
      });

      const result = await response.json();

      if (result.success) {
        // Update local state to reflect changes
        const { subject: updatedSubject, attendanceRecord } = result.data;
        
        // Update subjects with new stats
        setSubjects(prevSubjects => 
          prevSubjects.map(s => {
            if (s._id === subjectId) {
              const percentage = updatedSubject.totalLectures === 0 ? 0 : 
                Math.round((updatedSubject.attendedLectures / updatedSubject.totalLectures) * 1000) / 10;
              const safeToSkip = percentage < 75 ? 0 : 
                Math.max(0, Math.floor(updatedSubject.attendedLectures / 0.75) - updatedSubject.totalLectures);
              
              return {
                ...s,
                totalLectures: updatedSubject.totalLectures,
                attendedLectures: updatedSubject.attendedLectures,
                percentage,
                safeToSkip
              };
            }
            return s;
          })
        );

        // Add new attendance record (since we now support multiple records per day)
        setTodayRecords(prevRecords => [...prevRecords, attendanceRecord]);

      } else {
        throw new Error(result.error || 'Failed to mark attendance');
      }
    } catch (err) {
      console.error('Mark attendance error:', err);
      throw err; // Re-throw to let TodaySubjectRow handle it
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    try {
      const response = await fetch(`/api/attendance/mark?recordId=${recordId}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (result.success) {
        // Update local state to reflect changes
        const { subject: updatedSubject, deletedRecordId } = result.data;
        
        // Update subjects with new stats
        setSubjects(prevSubjects => 
          prevSubjects.map(s => {
            if (s._id === updatedSubject._id) {
              const percentage = updatedSubject.totalLectures === 0 ? 0 : 
                Math.round((updatedSubject.attendedLectures / updatedSubject.totalLectures) * 1000) / 10;
              const safeToSkip = percentage < 75 ? 0 : 
                Math.max(0, Math.floor(updatedSubject.attendedLectures / 0.75) - updatedSubject.totalLectures);
              
              return {
                ...s,
                totalLectures: updatedSubject.totalLectures,
                attendedLectures: updatedSubject.attendedLectures,
                percentage,
                safeToSkip
              };
            }
            return s;
          })
        );

        // Remove the deleted record from today's records
        setTodayRecords(prevRecords => 
          prevRecords.filter(record => record._id !== deletedRecordId)
        );

      } else {
        throw new Error(result.error || 'Failed to delete attendance record');
      }
    } catch (err) {
      console.error('Delete record error:', err);
      throw err;
    }
  };

  const getTodayRecordsForSubject = (subjectId: string): AttendanceRecord[] => {
    return todayRecords.filter(r => r.subjectId === subjectId);
  };

  const getTodayStats = () => {
    const totalMarked = todayRecords.filter(r => r.status !== 'no-class').length;
    const presentCount = todayRecords.filter(r => r.status === 'present').length;
    const absentCount = todayRecords.filter(r => r.status === 'absent').length;
    const noClassCount = todayRecords.filter(r => r.status === 'no-class').length;

    return { totalMarked, presentCount, absentCount, noClassCount };
  };

  const todayStats = getTodayStats();
  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Today's Attendance</h1>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <LoadingCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Today's Attendance</h1>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <div className="text-red-800 mb-2">⚠️ Error Loading Today's Data</div>
          <div className="text-red-600 mb-4">{error}</div>
          <button
            onClick={fetchData}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (subjects.length === 0) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Today's Attendance</h1>
        </div>

        <div className="text-center py-12">
          <div className="text-6xl mb-4">📅</div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            No Subjects to Mark
          </h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            You need to add some subjects before you can mark today's attendance. 
            Add your subjects with their current attendance status to get started.
          </p>
          <Link
            href="/subjects/add"
            className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <span>📚</span>
            <span>Add Your First Subject</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Today's Attendance</h1>
          <p className="text-gray-600 mt-1">{formattedDate}</p>
        </div>
        <Link
          href="/subjects/add"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add Subject
        </Link>
      </div>

      {/* Today's Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-blue-600">{todayStats.totalMarked}</div>
          <div className="text-sm text-gray-600">Classes Marked</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-green-600">{todayStats.presentCount}</div>
          <div className="text-sm text-gray-600">Present</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-red-600">{todayStats.absentCount}</div>
          <div className="text-sm text-gray-600">Absent</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-gray-600">{todayStats.noClassCount}</div>
          <div className="text-sm text-gray-600">No Class</div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-start space-x-3">
          <span className="text-blue-600 text-lg">💡</span>
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">How to mark attendance:</p>
            <ul className="space-y-1 text-xs">
              <li><strong>Present:</strong> You attended the class (total +1, attended +1)</li>
              <li><strong>Absent:</strong> Class happened but you didn't attend (total +1)</li>
              <li><strong>No Class:</strong> No class was scheduled (no changes to counters)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Subjects List */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Mark Attendance for Each Subject</h2>
        
        <div className="space-y-4">
          {subjects.map((subject) => (
            <TodaySubjectRow
              key={subject._id}
              subject={subject}
              todayRecords={getTodayRecordsForSubject(subject._id)}
              onMarkAttendance={handleMarkAttendance}
              onDeleteRecord={handleDeleteRecord}
              isLoading={loading}
            />
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/"
            className="flex items-center space-x-3 p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <span className="text-2xl">📊</span>
            <div>
              <div className="font-medium text-gray-900">View Dashboard</div>
              <div className="text-sm text-gray-600">See updated attendance statistics</div>
            </div>
          </Link>
          
          <Link
            href="/subjects"
            className="flex items-center space-x-3 p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <span className="text-2xl">📚</span>
            <div>
              <div className="font-medium text-gray-900">Manage Subjects</div>
              <div className="text-sm text-gray-600">Add or edit your subjects</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Progress Summary */}
      {todayStats.totalMarked > 0 && (
        <div className="bg-green-50 rounded-lg p-6 border border-green-200">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-green-600 text-lg">✅</span>
            <h3 className="text-lg font-semibold text-green-900">Today's Progress</h3>
          </div>
          <p className="text-green-800 text-sm">
            You've marked attendance for {todayStats.totalMarked} out of {subjects.length} subjects today. 
            {todayStats.totalMarked === subjects.length ? ' Great job staying on top of your attendance!' : 
             ` ${subjects.length - todayStats.totalMarked} subject${subjects.length - todayStats.totalMarked !== 1 ? 's' : ''} remaining.`}
          </p>
        </div>
      )}
    </div>
  );
}