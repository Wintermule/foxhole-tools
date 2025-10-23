import Link from 'next/link'

export default function DemoPage() {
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
              <Link href="/operations" className="text-foxhole-neutral-600 hover:text-foxhole-neutral-900">
                Operations
              </Link>
              <Link href="/login" className="btn-primary">
                Login
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foxhole-neutral-900">Live Demo</h1>
          <p className="mt-2 text-foxhole-neutral-600">
            Experience the Foxhole Operations Manager in action
          </p>
        </div>

        {/* Demo Video Placeholder */}
        <div className="mb-8 rounded-lg bg-white shadow-sm border border-foxhole-neutral-200 overflow-hidden">
          <div className="aspect-video bg-foxhole-neutral-100 flex items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-16 w-16 text-foxhole-neutral-400 mb-4">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-1 4H7a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-foxhole-neutral-900 mb-2">Interactive Demo Coming Soon</h3>
              <p className="text-foxhole-neutral-600 mb-4">
                A comprehensive walkthrough of all features and workflows
              </p>
              <button className="btn-primary bg-foxhole-colonial-primary hover:bg-foxhole-colonial-600">
                ▶ Play Demo Video
              </button>
            </div>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-foxhole-neutral-900">Key Features in Action</h2>

            <div className="rounded-lg bg-white p-6 shadow-sm border border-foxhole-neutral-200">
              <h3 className="text-lg font-semibold text-foxhole-neutral-900 mb-3">
                🎯 Smart Role Assignment Algorithm
              </h3>
              <p className="text-foxhole-neutral-600 mb-4">
                Watch how our Gale-Shapley algorithm automatically assigns roles based on:
              </p>
              <ul className="text-sm text-foxhole-neutral-600 space-y-1">
                <li>• Player preferences and experience levels</li>
                <li>• Regiment balance requirements</li>
                <li>• Role availability and priority</li>
                <li>• Historical performance data</li>
              </ul>
            </div>

            <div className="rounded-lg bg-white p-6 shadow-sm border border-foxhole-neutral-200">
              <h3 className="text-lg font-semibold text-foxhole-neutral-900 mb-3">
                📊 Real-time Analytics Dashboard
              </h3>
              <p className="text-foxhole-neutral-600 mb-4">
                See live participation tracking with:
              </p>
              <ul className="text-sm text-foxhole-neutral-600 space-y-1">
                <li>• Operation success rates by role type</li>
                <li>• Player engagement and retention metrics</li>
                <li>• Regiment coordination effectiveness</li>
                <li>• Predictive operation planning</li>
              </ul>
            </div>

            <div className="rounded-lg bg-white p-6 shadow-sm border border-foxhole-neutral-200">
              <h3 className="text-lg font-semibold text-foxhole-neutral-900 mb-3">
                🔗 Discord Integration
              </h3>
              <p className="text-foxhole-neutral-600 mb-4">
                Seamless workflow integration:
              </p>
              <ul className="text-sm text-foxhole-neutral-600 space-y-1">
                <li>• OAuth authentication with Discord roles</li>
                <li>• Automatic role call notifications</li>
                <li>• Operation reminders and updates</li>
                <li>• Voice channel coordination</li>
              </ul>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-foxhole-neutral-900">Try It Yourself</h2>

            {/* Interactive Demo Links */}
            <div className="space-y-4">
              <Link
                href="/operations"
                className="block rounded-lg bg-foxhole-colonial-primary p-6 text-white hover:bg-foxhole-colonial-600 transition-colors"
              >
                <h3 className="text-lg font-semibold mb-2">Browse Live Operations</h3>
                <p className="text-foxhole-colonial-100">
                  View current operations with mock data to see the interface in action
                </p>
                <div className="mt-3 text-sm font-medium">
                  View Operations →
                </div>
              </Link>

              <Link
                href="/register"
                className="block rounded-lg bg-foxhole-warden-primary p-6 text-white hover:bg-foxhole-warden-600 transition-colors"
              >
                <h3 className="text-lg font-semibold mb-2">Test Registration Flow</h3>
                <p className="text-foxhole-warden-100">
                  Try our multi-step signup process with intelligent role preference detection
                </p>
                <div className="mt-3 text-sm font-medium">
                  Start Registration →
                </div>
              </Link>

              <Link
                href="/login"
                className="block rounded-lg bg-foxhole-neutral-600 p-6 text-white hover:bg-foxhole-neutral-700 transition-colors"
              >
                <h3 className="text-lg font-semibold mb-2">Discord Login Demo</h3>
                <p className="text-foxhole-neutral-100">
                  See how Discord OAuth integration works (demo mode)
                </p>
                <div className="mt-3 text-sm font-medium">
                  Try Login →
                </div>
              </Link>
            </div>

            {/* Stats Preview */}
            <div className="rounded-lg bg-white p-6 shadow-sm border border-foxhole-neutral-200">
              <h3 className="text-lg font-semibold text-foxhole-neutral-900 mb-4">
                Sample Analytics Preview
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-foxhole-colonial-primary">94%</div>
                  <div className="text-sm text-foxhole-neutral-600">Assignment Accuracy</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foxhole-warden-primary">67</div>
                  <div className="text-sm text-foxhole-neutral-600">Avg Participants</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-foxhole-neutral-600">3.2s</div>
                  <div className="text-sm text-foxhole-neutral-600">Assignment Time</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">87%</div>
                  <div className="text-sm text-foxhole-neutral-600">Success Rate</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <div className="rounded-lg bg-foxhole-neutral-100 p-8">
            <h2 className="text-2xl font-bold text-foxhole-neutral-900 mb-4">
              Ready to Transform Your Operations?
            </h2>
            <p className="text-foxhole-neutral-600 mb-6 max-w-2xl mx-auto">
              Join regiments that have already improved their coordination efficiency by 300% with automated role assignments and real-time analytics.
            </p>
            <div className="flex items-center justify-center gap-x-4">
              <Link href="/register" className="btn-primary bg-foxhole-colonial-primary hover:bg-foxhole-colonial-600">
                Get Started Free
              </Link>
              <Link href="#" className="btn-secondary">
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}