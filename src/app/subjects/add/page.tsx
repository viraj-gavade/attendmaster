'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AddSubjectPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    totalLectures: '',
    attendedLectures: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name.trim()) {
      setError('Subject name is required');
      return;
    }

    const totalLectures = parseInt(formData.totalLectures) || 0;
    const attendedLectures = parseInt(formData.attendedLectures) || 0;

    if (attendedLectures > totalLectures) {
      setError('Attended lectures cannot exceed total lectures');
      return;
    }

    if (totalLectures < 0 || attendedLectures < 0) {
      setError('Lecture counts cannot be negative');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/subjects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          totalLectures,
          attendedLectures
        })
      });

      const result = await response.json();

      if (result.success) {
        router.push('/subjects');
      } else {
        setError(result.error || 'Failed to create subject');
      }
    } catch (err) {
      console.error('Create subject error:', err);
      setError('Failed to create subject');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const calculatePercentage = () => {
    const total = parseInt(formData.totalLectures) || 0;
    const attended = parseInt(formData.attendedLectures) || 0;
    
    if (total === 0) return 0;
    return Math.round((attended / total) * 1000) / 10;
  };

  const getPercentageColor = (percentage: number) => {
    if (percentage >= 75) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const percentage = calculatePercentage();

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 mb-4">
          <Link
            href="/subjects"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            ← Back to Subjects
          </Link>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Add New Subject</h1>
        <p className="text-gray-600 mt-1">
          Add a subject with its current attendance status to start tracking
        </p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="text-red-800 text-sm">{error}</div>
            </div>
          )}

          {/* Subject Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Subject Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Database Management System"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Enter the full name of your subject or course
            </p>
          </div>

          {/* Total Lectures */}
          <div>
            <label htmlFor="totalLectures" className="block text-sm font-medium text-gray-700 mb-2">
              Total Lectures So Far
            </label>
            <input
              type="number"
              id="totalLectures"
              name="totalLectures"
              value={formData.totalLectures}
              onChange={handleChange}
              placeholder="e.g., 23"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Total number of lectures that have already happened for this subject
            </p>
          </div>

          {/* Attended Lectures */}
          <div>
            <label htmlFor="attendedLectures" className="block text-sm font-medium text-gray-700 mb-2">
              Lectures Attended
            </label>
            <input
              type="number"
              id="attendedLectures"
              name="attendedLectures"
              value={formData.attendedLectures}
              onChange={handleChange}
              placeholder="e.g., 18"
              min="0"
              max={formData.totalLectures || undefined}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Number of lectures you have attended out of the total
            </p>
          </div>

          {/* Preview */}
          {(formData.totalLectures || formData.attendedLectures) && (
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <h3 className="font-medium text-gray-900 mb-3">Preview</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Attendance:</span>
                  <span className="ml-2 font-medium">
                    {formData.attendedLectures || 0}/{formData.totalLectures || 0}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Percentage:</span>
                  <span className={`ml-2 font-bold ${getPercentageColor(percentage)}`}>
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              {percentage > 0 && (
                <div className="mt-3">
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
              )}
              
              {percentage < 75 && percentage > 0 && (
                <div className="mt-2 text-xs text-orange-600">
                  ⚠️ This subject is currently below the 75% attendance requirement
                </div>
              )}
            </div>
          )}

          {/* Submit Button */}
          <div className="flex space-x-3">
            <button
              type="submit"
              disabled={loading || !formData.name.trim()}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Adding Subject...' : 'Add Subject'}
            </button>
            <Link
              href="/subjects"
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-center"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>

      {/* Help Section */}
      <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">💡 How to Add a Subject</h3>
        <div className="text-sm text-blue-800 space-y-2">
          <p>
            <strong>Subject Name:</strong> Enter the full name of your course (e.g., "Database Management System", "Data Structures")
          </p>
          <p>
            <strong>Total Lectures:</strong> How many lectures have already happened for this subject since the semester started?
          </p>
          <p>
            <strong>Attended Lectures:</strong> Out of those total lectures, how many did you attend?
          </p>
          <p className="pt-2 border-t border-blue-200">
            <strong>Example:</strong> If DBMS has had 23 lectures so far and you attended 18 of them, 
            enter "23" for total and "18" for attended. AttendMaster will start tracking from this point forward.
          </p>
        </div>
      </div>
    </div>
  );
}