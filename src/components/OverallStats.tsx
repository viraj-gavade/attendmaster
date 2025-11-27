import { getPercentageColor, formatAttendance } from '@/lib/attendance-utils';

interface OverallStatsProps {
  stats: {
    totalLectures: number;
    attendedLectures: number;
    percentage: number;
    safeToSkip: number;
  };
}

export default function OverallStats({ stats }: OverallStatsProps) {
  const colorClass = getPercentageColor(stats.percentage);

  return (
    <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-lg p-6 text-black">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Overall Attendance</h2>
        <div className="text-right">
          <div className="text-3xl font-bold">
            {stats.percentage.toFixed(1)}%
          </div>
          <div className="text-sm opacity-90">
            {formatAttendance(stats.attendedLectures, stats.totalLectures)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white bg-opacity-20 rounded-lg p-4">
          <div className="text-sm opacity-90 mb-1">Total Lectures</div>
          <div className="text-2xl font-bold">{stats.totalLectures}</div>
        </div>

        <div className="bg-white bg-opacity-20 rounded-lg p-4">
          <div className="text-sm opacity-90 mb-1">Attended</div>
          <div className="text-2xl font-bold">{stats.attendedLectures}</div>
        </div>
      </div>

      <div className="mt-4 p-4 bg-white bg-opacity-20 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-sm">Safe to skip overall</span>
          <span className="text-lg font-bold">
            {stats.safeToSkip} class{stats.safeToSkip !== 1 ? 'es' : ''}
          </span>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="mt-4">
        <div className="w-full bg-white bg-opacity-30 rounded-full h-3">
          <div
            className="bg-white h-3 rounded-full transition-all duration-300"
            style={{ width: `${Math.min(100, stats.percentage)}%` }}
          />
        </div>
      </div>
    </div>
  );
}