'use client';

import { useState } from 'react';

interface AttendanceRecord {
  _id: string;
  status: 'present' | 'absent' | 'no-class';
  date: string;
}

interface TodaySubjectRowProps {
  subject: {
    _id: string;
    name: string;
    totalLectures: number;
    attendedLectures: number;
    percentage: number;
  };
  todayRecords: AttendanceRecord[];
  onMarkAttendance: (subjectId: string, status: 'present' | 'absent' | 'no-class') => Promise<void>;
  onDeleteRecord?: (recordId: string) => Promise<void>;
  isLoading?: boolean;
}

export default function TodaySubjectRow({ 
  subject, 
  todayRecords, 
  onMarkAttendance,
  onDeleteRecord,
  isLoading = false
}: TodaySubjectRowProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (status: 'present' | 'absent' | 'no-class') => {
    if (isUpdating || isLoading) return;
    
    setIsUpdating(true);
    try {
      await onMarkAttendance(subject._id, status);
    } catch (error) {
      console.error('Error updating attendance:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    if (isUpdating || isLoading || !onDeleteRecord) return;
    
    setIsUpdating(true);
    try {
      await onDeleteRecord(recordId);
    } catch (error) {
      console.error('Error deleting record:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  // Calculate today's statistics
  const presentCount = todayRecords.filter(r => r.status === 'present').length;
  const absentCount = todayRecords.filter(r => r.status === 'absent').length;
  const noClassCount = todayRecords.filter(r => r.status === 'no-class').length;
  const totalMarked = presentCount + absentCount + noClassCount;

  const getButtonClass = (status: string) => {
    const baseClass = "px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";
    
    switch (status) {
      case 'present':
        return `${baseClass} bg-green-100 text-green-700 hover:bg-green-200 hover:text-green-800`;
      case 'absent':
        return `${baseClass} bg-red-100 text-red-700 hover:bg-red-200 hover:text-red-800`;
      case 'no-class':
        return `${baseClass} bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-800`;
      default:
        return baseClass;
    }
  };

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 75) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        {/* Subject Info */}
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-lg mb-1">
            {subject.name}
          </h3>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>
              {subject.attendedLectures}/{subject.totalLectures} lectures
            </span>
            <span className={`font-medium ${getPercentageColor(subject.percentage)}`}>
              {subject.percentage.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <button
            onClick={() => handleStatusChange('present')}
            disabled={isUpdating || isLoading}
            className={getButtonClass('present')}
          >
            {isUpdating ? 'Updating...' : `Present ${presentCount > 0 ? `(${presentCount})` : ''}`}
          </button>
          
          <button
            onClick={() => handleStatusChange('absent')}
            disabled={isUpdating || isLoading}
            className={getButtonClass('absent')}
          >
            {isUpdating ? 'Updating...' : `Absent ${absentCount > 0 ? `(${absentCount})` : ''}`}
          </button>
          
          <button
            onClick={() => handleStatusChange('no-class')}
            disabled={isUpdating || isLoading}
            className={getButtonClass('no-class')}
          >
            {isUpdating ? 'Updating...' : `No Class ${noClassCount > 0 ? `(${noClassCount})` : ''}`}
          </button>
        </div>
      </div>

      {/* Today's Records */}
      {totalMarked > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-600">Today's records:</span>
            <div className="flex space-x-4">
              {presentCount > 0 && (
                <span className="text-green-600 font-medium">{presentCount} Present</span>
              )}
              {absentCount > 0 && (
                <span className="text-red-600 font-medium">{absentCount} Absent</span>
              )}
              {noClassCount > 0 && (
                <span className="text-gray-600 font-medium">{noClassCount} No Class</span>
              )}
            </div>
          </div>
          
          {/* Individual Records with Delete Buttons */}
          {onDeleteRecord && (
            <div className="flex flex-wrap gap-2">
              {todayRecords.map((record, index) => (
                <div
                  key={record._id}
                  className={`flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium ${
                    record.status === 'present'
                      ? 'bg-green-100 text-green-800'
                      : record.status === 'absent'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <span>
                    #{index + 1} {record.status === 'present' ? '✓ Present' : 
                     record.status === 'absent' ? '✗ Absent' : '○ No Class'}
                  </span>
                  <button
                    onClick={() => handleDeleteRecord(record._id)}
                    disabled={isUpdating}
                    className="ml-2 text-red-500 hover:text-red-700 transition-colors disabled:opacity-50"
                    title="Delete this record"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}