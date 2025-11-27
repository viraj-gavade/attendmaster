'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import SubjectCard from '@/components/SubjectCard';
import { LoadingCard } from '@/components/LoadingSpinner';
import { useDataRefresh } from '@/contexts/DataContext';

interface Subject {
  _id: string;
  name: string;
  totalLectures: number;
  attendedLectures: number;
  percentage: number;
  safeToSkip: number;
  createdAt: string;
  updatedAt: string;
}

export default function SubjectsPage() {
  const { refreshTrigger } = useDataRefresh();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/subjects');
      const result = await response.json();
      
      if (result.success) {
        // Calculate stats for each subject
        const subjectsWithStats = result.data.map((subject: any) => {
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
        setError(result.error || 'Failed to fetch subjects');
      }
    } catch (err) {
      setError('Failed to fetch subjects');
      console.error('Subjects fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (subjectId: string) => {
    if (!confirm('Are you sure you want to delete this subject? This action cannot be undone.')) {
      return;
    }

    try {
      setDeletingId(subjectId);
      
      const response = await fetch(`/api/subjects/${subjectId}`, {
        method: 'DELETE',
      });
      
      const result = await response.json();
      
      if (result.success) {
        setSubjects(subjects.filter(s => s._id !== subjectId));
      } else {
        alert(result.error || 'Failed to delete subject');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete subject');
    } finally {
      setDeletingId(null);
    }
  };

  const handleUpdate = (subjectId: string, updatedSubject: any) => {
    // Update the subject in the local state with recalculated stats
    const percentage = updatedSubject.totalLectures === 0 ? 0 : 
      Math.round((updatedSubject.attendedLectures / updatedSubject.totalLectures) * 1000) / 10;
    const safeToSkip = percentage < 75 ? 0 : 
      Math.max(0, Math.floor(updatedSubject.attendedLectures / 0.75) - updatedSubject.totalLectures);
    
    const subjectWithStats = {
      ...updatedSubject,
      percentage,
      safeToSkip
    };

    setSubjects(subjects.map(s => s._id === subjectId ? subjectWithStats : s));
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // Listen for data refresh triggers
  useEffect(() => {
    if (refreshTrigger > 0) {
      fetchSubjects();
    }
  }, [refreshTrigger]);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Manage Subjects</h1>
          <Link
            href="/subjects/add"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Subject
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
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
          <h1 className="text-3xl font-bold text-gray-900">Manage Subjects</h1>
          <Link
            href="/subjects/add"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Subject
          </Link>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <div className="text-red-800 mb-2">⚠️ Error Loading Subjects</div>
          <div className="text-red-600 mb-4">{error}</div>
          <button
            onClick={fetchSubjects}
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
          <h1 className="text-3xl font-bold text-gray-900">Manage Subjects</h1>
          <Link
            href="/subjects/add"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Subject
          </Link>
        </div>

        <div className="text-center py-12">
          <div className="text-6xl mb-4">📚</div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">
            No Subjects Yet
          </h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Add your first subject to start tracking your attendance. 
            You can set up the current state of your attendance when adding each subject.
          </p>
          <Link
            href="/subjects/add"
            className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <span>📝</span>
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
          <h1 className="text-3xl font-bold text-gray-900">Manage Subjects</h1>
          <p className="text-gray-600 mt-1">
            Edit attendance data and manage your subjects
          </p>
        </div>
        <Link
          href="/subjects/add"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Add Subject
        </Link>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">{subjects.length}</div>
          <div className="text-sm text-gray-600">Total Subjects</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-green-600">
            {subjects.filter(s => s.percentage >= 75).length}
          </div>
          <div className="text-sm text-gray-600">Safe (≥75%)</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-red-600">
            {subjects.filter(s => s.percentage < 75).length}
          </div>
          <div className="text-sm text-gray-600">At Risk (&lt;75%)</div>
        </div>
      </div>

      {/* Subjects Grid */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Your Subjects</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((subject) => (
            <div key={subject._id} className="relative">
              {deletingId === subject._id && (
                <div className="absolute inset-0 bg-white bg-opacity-75 z-10 flex items-center justify-center rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin h-5 w-5 border-2 border-red-600 border-t-transparent rounded-full"></div>
                    <span className="text-red-600 font-medium">Deleting...</span>
                  </div>
                </div>
              )}
              <SubjectCard
                subject={subject}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
                showActions={true}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Help */}
      <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            href="/today"
            className="flex items-center space-x-3 p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <span className="text-2xl">📅</span>
            <div>
              <div className="font-medium text-gray-900">Mark Today's Attendance</div>
              <div className="text-sm text-gray-600">Record attendance for your classes</div>
            </div>
          </Link>
          
          <Link
            href="/"
            className="flex items-center space-x-3 p-4 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <span className="text-2xl">📊</span>
            <div>
              <div className="font-medium text-gray-900">View Dashboard</div>
              <div className="text-sm text-gray-600">See overall attendance statistics</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}