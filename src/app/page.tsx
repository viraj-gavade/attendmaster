'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import OverallStats from '@/components/OverallStats';
import SubjectCard from '@/components/SubjectCard';
import { LoadingCard, LoadingOverallStats } from '@/components/LoadingSpinner';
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

interface DashboardData {
  subjects: Subject[];
  overall: {
    totalLectures: number;
    attendedLectures: number;
    percentage: number;
    safeToSkip: number;
  };
  summary: {
    totalSubjects: number;
    subjectsAtRisk: number;
    subjectsSafe: number;
    todayMarked: number;
  };
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { refreshTrigger } = useDataRefresh();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/dashboard/summary');
      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error || 'Failed to fetch dashboard data');
      }
    } catch (err) {
      setError('Failed to fetch dashboard data');
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === 'loading') return; // Still loading
    
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }
    
    if (status === 'authenticated') {
      fetchDashboardData();
    }
  }, [status, router]);

  // Listen for data refresh triggers
  useEffect(() => {
    if (status === 'authenticated' && refreshTrigger > 0) {
      fetchDashboardData();
    }
  }, [refreshTrigger, status]);

  // Show loading while checking authentication
  if (status === 'loading' || loading) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        </div>
        
        <LoadingOverallStats />
        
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
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <div className="text-red-800 mb-2">⚠️ Error Loading Dashboard</div>
          <div className="text-red-600 mb-4">{error}</div>
          <button
            onClick={fetchDashboardData}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!data || data.subjects.length === 0) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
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
            Welcome to AttendMaster!
          </h2>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Start tracking your attendance by adding your first subject. 
            Set up your current attendance status to begin monitoring your academic progress.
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
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Track your attendance across all subjects
          </p>
        </div>
        <div className="flex space-x-3">
          <Link
            href="/today"
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            Mark Today
          </Link>
          <Link
            href="/subjects/add"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Subject
          </Link>
        </div>
      </div>

      {/* Overall Statistics */}
      <OverallStats stats={data.overall} />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">{data.summary.totalSubjects}</div>
          <div className="text-sm text-gray-600">Total Subjects</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-green-600">{data.summary.subjectsSafe}</div>
          <div className="text-sm text-gray-600">Safe (≥75%)</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-red-600">{data.summary.subjectsAtRisk}</div>
          <div className="text-sm text-gray-600">At Risk (&lt;75%)</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
          <div className="text-2xl font-bold text-blue-600">{data.summary.todayMarked}</div>
          <div className="text-sm text-gray-600">Marked Today</div>
        </div>
      </div>

      {/* Subjects Grid */}
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Your Subjects</h2>
          <Link
            href="/subjects"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Manage All →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.subjects.map((subject) => (
            <SubjectCard
              key={subject._id}
              subject={subject}
            />
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/today"
            className="flex items-center space-x-3 p-4 bg-white rounded-lg border border-blue-200 hover:bg-blue-50 transition-colors"
          >
            <span className="text-2xl">📅</span>
            <div>
              <div className="font-medium text-gray-900">Mark Today's Attendance</div>
              <div className="text-sm text-gray-600">Record today's classes</div>
            </div>
          </Link>
          
          <Link
            href="/subjects/add"
            className="flex items-center space-x-3 p-4 bg-white rounded-lg border border-blue-200 hover:bg-blue-50 transition-colors"
          >
            <span className="text-2xl">📚</span>
            <div>
              <div className="font-medium text-gray-900">Add New Subject</div>
              <div className="text-sm text-gray-600">Start tracking a new course</div>
            </div>
          </Link>
          
          <Link
            href="/subjects"
            className="flex items-center space-x-3 p-4 bg-white rounded-lg border border-blue-200 hover:bg-blue-50 transition-colors"
          >
            <span className="text-2xl">⚙️</span>
            <div>
              <div className="font-medium text-gray-900">Manage Subjects</div>
              <div className="text-sm text-gray-600">Edit or delete subjects</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
