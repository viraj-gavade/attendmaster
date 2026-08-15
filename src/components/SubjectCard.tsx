import { useState } from 'react';
import { 
  calculatePercentage, 
  calculateSafeToSkip, 
  calculateClassesToAttend,
  getPercentageColor, 
  formatAttendance 
} from '@/lib/attendance-utils';
import { useDataRefresh } from '@/contexts/DataContext';

interface SubjectCardProps {
  subject: {
    _id: string;
    name: string;
    totalLectures: number;
    attendedLectures: number;
    percentage?: number;
    safeToSkip?: number;
  };
  onEdit?: (subject: any) => void;
  onDelete?: (subjectId: string) => void;
  onUpdate?: (subjectId: string, updatedSubject: any) => void;
  showActions?: boolean;
}

export default function SubjectCard({ 
  subject, 
  onEdit, 
  onDelete, 
  onUpdate,
  showActions = false 
}: SubjectCardProps) {
  // Try to get refresh function, but don't fail if DataProvider is not available
  let refreshData: (() => void) | null = null;
  try {
    const dataRefresh = useDataRefresh();
    refreshData = dataRefresh.refreshData;
  } catch (e) {
    // DataProvider not available, that's okay
  }

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState({
    name: subject.name,
    totalLectures: subject.totalLectures,
    attendedLectures: subject.attendedLectures
  });
  
  const percentage = subject.percentage ?? calculatePercentage(subject.attendedLectures, subject.totalLectures);
  const safeToSkip = subject.safeToSkip ?? calculateSafeToSkip(subject.attendedLectures, subject.totalLectures);
  const isAtRisk = percentage < 75;
  const classesNeeded = isAtRisk
    ? calculateClassesToAttend(subject.attendedLectures, subject.totalLectures, 75)
    : null;
  
  const colorClass = getPercentageColor(percentage);

  const handleEdit = () => {
    if (onEdit) {
      onEdit(subject);
    } else {
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({
      name: subject.name,
      totalLectures: subject.totalLectures,
      attendedLectures: subject.attendedLectures
    });
  };

  const handleSave = async () => {
    if (!editData.name.trim()) {
      alert('Subject name cannot be empty');
      return;
    }

    if (editData.attendedLectures > editData.totalLectures) {
      alert('Attended lectures cannot exceed total lectures');
      return;
    }

    if (editData.totalLectures < 0 || editData.attendedLectures < 0) {
      alert('Lecture counts cannot be negative');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`/api/subjects/${subject._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editData.name.trim(),
          totalLectures: editData.totalLectures,
          attendedLectures: editData.attendedLectures
        }),
      });

      const result = await response.json();

      if (result.success) {
        setIsEditing(false);
        // Call the update callback if provided to refresh the parent component
        if (onUpdate) {
          onUpdate(subject._id, result.data);
        }
        // Trigger global data refresh for dashboard and other components
        if (refreshData) {
          refreshData();
        }
      } else {
        alert(result.error || 'Failed to update subject');
      }
    } catch (error) {
      console.error('Update error:', error);
      alert('Failed to update subject');
    } finally {
      setLoading(false);
    }
  };

  if (isEditing) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
        <div className="space-y-4">
          {/* Subject Name Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject Name
            </label>
            <input
              type="text"
              value={editData.name}
              onChange={(e) => setEditData({ ...editData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter subject name"
            />
          </div>

          {/* Total Lectures Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Total Lectures
            </label>
            <input
              type="number"
              min="0"
              value={editData.totalLectures}
              onChange={(e) => setEditData({ ...editData, totalLectures: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Attended Lectures Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Attended Lectures
            </label>
            <input
              type="number"
              min="0"
              max={editData.totalLectures}
              value={editData.attendedLectures}
              onChange={(e) => setEditData({ ...editData, attendedLectures: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2 pt-2">
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={handleCancel}
              disabled={loading}
              className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-900 truncate">
          {subject.name}
        </h3>
        {showActions && (
          <div className="flex space-x-2 ml-2">
            <button
              onClick={handleEdit}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              Edit
            </button>
            {onDelete && (
              <button
                onClick={() => onDelete(subject._id)}
                className="text-red-600 hover:text-red-800 text-sm"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className="space-y-3">
        {/* Attendance Ratio */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Attendance</span>
          <span className="text-sm font-medium">
            {formatAttendance(subject.attendedLectures, subject.totalLectures)}
          </span>
        </div>

        {/* Percentage */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Percentage</span>
          <span className={`text-sm font-bold px-2 py-1 rounded-full ${colorClass}`}>
            {percentage.toFixed(1)}%
          </span>
        </div>

        {/* Safe to Skip / Lectures Needed */}
        {isAtRisk ? (
          <div className="flex items-start space-x-2 mt-1 p-2.5 bg-red-50 rounded-lg border border-red-200">
            <span className="text-base flex-shrink-0 mt-0.5">⚠️</span>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-red-700">Below 75% — At Risk</div>
              {classesNeeded !== null && classesNeeded > 0 ? (
                <div className="text-xs text-red-600 mt-0.5">
                  Attend <span className="font-bold text-red-800">{classesNeeded}</span> more lecture{classesNeeded !== 1 ? 's' : ''} to reach 75%
                </div>
              ) : (
                <div className="text-xs text-red-600 mt-0.5">Attend every class to recover.</div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">✅ Safe to skip</span>
            <span className="text-sm font-medium text-green-700">
              {safeToSkip} class{safeToSkip !== 1 ? 'es' : ''}
            </span>
          </div>
        )}

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              percentage >= 75 
                ? 'bg-green-500' 
                : percentage >= 60 
                ? 'bg-yellow-500' 
                : 'bg-red-500'
            }`}
            style={{ width: `${Math.min(100, percentage)}%` }}
          />
        </div>
      </div>
    </div>
  );
}