interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const sizeClass = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  }[size];

  return (
    <div className={`${sizeClass} ${className}`}>
      <div className="animate-spin rounded-full h-full w-full border-2 border-gray-300 border-t-blue-600"></div>
    </div>
  );
}

export function LoadingCard() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="animate-pulse">
        <div className="h-4 bg-gray-300 rounded mb-4"></div>
        <div className="space-y-3">
          <div className="flex justify-between">
            <div className="h-3 bg-gray-300 rounded w-20"></div>
            <div className="h-3 bg-gray-300 rounded w-12"></div>
          </div>
          <div className="flex justify-between">
            <div className="h-3 bg-gray-300 rounded w-24"></div>
            <div className="h-3 bg-gray-300 rounded w-16"></div>
          </div>
          <div className="flex justify-between">
            <div className="h-3 bg-gray-300 rounded w-28"></div>
            <div className="h-3 bg-gray-300 rounded w-20"></div>
          </div>
          <div className="w-full bg-gray-300 rounded-full h-2"></div>
        </div>
      </div>
    </div>
  );
}

export function LoadingOverallStats() {
  return (
    <div className="bg-gray-300 rounded-lg shadow-lg p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-8 bg-gray-400 rounded w-48"></div>
        <div className="text-right">
          <div className="h-10 bg-gray-400 rounded w-20 mb-2"></div>
          <div className="h-4 bg-gray-400 rounded w-16"></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-gray-400 rounded-lg p-4">
          <div className="h-4 bg-gray-500 rounded mb-1"></div>
          <div className="h-8 bg-gray-500 rounded"></div>
        </div>
        <div className="bg-gray-400 rounded-lg p-4">
          <div className="h-4 bg-gray-500 rounded mb-1"></div>
          <div className="h-8 bg-gray-500 rounded"></div>
        </div>
      </div>

      <div className="p-4 bg-gray-400 rounded-lg mb-4">
        <div className="flex justify-between items-center">
          <div className="h-4 bg-gray-500 rounded w-32"></div>
          <div className="h-6 bg-gray-500 rounded w-24"></div>
        </div>
      </div>

      <div className="w-full bg-gray-400 rounded-full h-3"></div>
    </div>
  );
}