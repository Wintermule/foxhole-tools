import Link from 'next/link'

// Mock data for immediate testing - will replace with API calls later
const mockOperations = [
  {
    id: '1',
    title: 'Weekend Push - Colonial',
    description: 'Large scale colonial operation targeting key warden positions',
    scheduledFor: '2025-10-12T14:00:00Z',
    registrationDeadline: '2025-10-11T12:00:00Z',
    maxParticipants: 100,
    currentParticipants: 67,
    faction: 'Colonial',
    operationType: 'Assault',
    status: 'Active'
  },
  {
    id: '2',
    title: 'Logistics Run - Warden',
    description: 'Critical supplies delivery to frontline positions',
    scheduledFor: '2025-10-13T10:00:00Z',
    registrationDeadline: '2025-10-12T18:00:00Z',
    maxParticipants: 30,
    currentParticipants: 12,
    faction: 'Warden',
    operationType: 'Logistics',
    status: 'Active'
  },
  {
    id: '3',
    title: 'Night Raid - Colonial',
    description: 'Stealth operation behind enemy lines',
    scheduledFor: '2025-10-14T02:00:00Z',
    registrationDeadline: '2025-10-13T20:00:00Z',
    maxParticipants: 25,
    currentParticipants: 8,
    faction: 'Colonial',
    operationType: 'Special Operations',
    status: 'Planned'
  }
]

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function getFactionColor(faction: string) {
  return faction === 'Colonial' ? 'bg-foxhole-colonial-primary' : 'bg-foxhole-warden-primary'
}

function getStatusColor(status: string) {
  switch (status) {
    case 'Active': return 'bg-green-500'
    case 'Planned': return 'bg-blue-500'
    case 'Completed': return 'bg-gray-500'
    default: return 'bg-gray-400'
  }
}

export default function OperationsPage() {
  return (
    <div className="min-h-screen bg-foxhole-neutral-50">
      {/* Header */}
      <header className="border-b border-foxhole-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <Link href="/" className="text-xl font-bold text-foxhole-neutral-900 hover:text-foxhole-colonial-primary">
                Foxhole Operations Manager
              </Link>
            </div>
            <nav className="flex items-center space-x-4">
              <Link href="/login" className="btn-primary">
                Login with Discord
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foxhole-neutral-900">Active Operations</h1>
          <p className="mt-2 text-foxhole-neutral-600">
            Join ongoing and upcoming operations. Login with Discord to sign up.
          </p>
        </div>

        {/* Operations Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {mockOperations.map((operation) => (
            <div key={operation.id} className="overflow-hidden rounded-lg bg-white shadow">
              <div className="p-6">
                {/* Header with faction and status */}
                <div className="mb-4 flex items-center justify-between">
                  <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium text-white ${getFactionColor(operation.faction)}`}>
                    {operation.faction}
                  </span>
                  <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium text-white ${getStatusColor(operation.status)}`}>
                    {operation.status}
                  </span>
                </div>

                {/* Operation Info */}
                <h3 className="text-lg font-semibold text-foxhole-neutral-900 mb-2">
                  {operation.title}
                </h3>
                <p className="text-sm text-foxhole-neutral-600 mb-4">
                  {operation.description}
                </p>

                {/* Details */}
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-foxhole-neutral-500">Type:</span>
                    <span className="text-foxhole-neutral-900">{operation.operationType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foxhole-neutral-500">Scheduled:</span>
                    <span className="text-foxhole-neutral-900">{formatDate(operation.scheduledFor)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foxhole-neutral-500">Registration closes:</span>
                    <span className="text-foxhole-neutral-900">{formatDate(operation.registrationDeadline)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foxhole-neutral-500">Participants:</span>
                    <span className="text-foxhole-neutral-900">
                      {operation.currentParticipants}/{operation.maxParticipants}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex justify-between text-sm text-foxhole-neutral-600 mb-1">
                    <span>Registration Progress</span>
                    <span>{Math.round((operation.currentParticipants / operation.maxParticipants) * 100)}%</span>
                  </div>
                  <div className="w-full bg-foxhole-neutral-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getFactionColor(operation.faction)}`}
                      style={{ width: `${(operation.currentParticipants / operation.maxParticipants) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="mt-6">
                  <Link
                    href="/login"
                    className="w-full btn-primary bg-foxhole-colonial-primary hover:bg-foxhole-colonial-600 text-center"
                  >
                    Login to Sign Up
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State Message */}
        {mockOperations.length === 0 && (
          <div className="text-center py-12">
            <div className="mx-auto h-12 w-12 text-foxhole-neutral-400">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="mt-2 text-sm font-medium text-foxhole-neutral-900">No operations</h3>
            <p className="mt-1 text-sm text-foxhole-neutral-500">No active operations at the moment.</p>
          </div>
        )}

        {/* Help Text */}
        <div className="mt-8 rounded-lg bg-foxhole-neutral-100 p-6">
          <h3 className="text-lg font-medium text-foxhole-neutral-900 mb-2">How it works</h3>
          <ul className="text-sm text-foxhole-neutral-600 space-y-1">
            <li>• Operations are created by regiment commanders</li>
            <li>• Login with Discord to sign up for operations</li>
            <li>• Role assignments are made automatically based on preferences</li>
            <li>• Receive notifications and updates through Discord</li>
          </ul>
        </div>
      </main>
    </div>
  )
}