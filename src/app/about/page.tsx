import Link from 'next/link'

export default function AboutPage() {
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
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-foxhole-neutral-900">About Foxhole Operations Manager</h1>
          <p className="mt-2 text-foxhole-neutral-600">
            Built by Foxhole veterans, for Foxhole veterans
          </p>
        </div>

        <div className="prose prose-lg max-w-none">
          <div className="rounded-lg bg-white p-8 shadow-sm border border-foxhole-neutral-200">
            <h2 className="text-2xl font-bold text-foxhole-neutral-900 mb-4">Our Mission</h2>
            <p className="text-foxhole-neutral-600 mb-6">
              Replace the chaos of Google Forms and manual spreadsheets with a purpose-built platform
              for Foxhole regiment coordination. We understand the unique challenges of multi-clan
              operations because we've lived them.
            </p>

            <h2 className="text-2xl font-bold text-foxhole-neutral-900 mb-4">The Problem We Solve</h2>
            <p className="text-foxhole-neutral-600 mb-4">
              Every Foxhole regiment commander knows the pain:
            </p>
            <ul className="list-disc list-inside text-foxhole-neutral-600 mb-6 space-y-2">
              <li>Hours spent manually assigning roles from Google Form responses</li>
              <li>Last-minute dropouts destroying carefully planned compositions</li>
              <li>No visibility into player preferences or experience levels</li>
              <li>Discord role calls that reach the wrong people at the wrong time</li>
              <li>Zero analytics to improve future operations</li>
            </ul>

            <h2 className="text-2xl font-bold text-foxhole-neutral-900 mb-4">Our Solution</h2>
            <p className="text-foxhole-neutral-600 mb-4">
              An integrated platform that handles the entire operation lifecycle:
            </p>
            <div className="grid gap-4 md:grid-cols-2 mb-6">
              <div className="rounded-lg bg-foxhole-neutral-50 p-4">
                <h3 className="font-semibold text-foxhole-neutral-900 mb-2">Smart Assignment Algorithm</h3>
                <p className="text-sm text-foxhole-neutral-600">
                  Our Gale-Shapley algorithm matches players to roles optimally,
                  considering preferences, experience, and regiment balance.
                </p>
              </div>
              <div className="rounded-lg bg-foxhole-neutral-50 p-4">
                <h3 className="font-semibold text-foxhole-neutral-900 mb-2">Discord Integration</h3>
                <p className="text-sm text-foxhole-neutral-600">
                  OAuth authentication, role-based notifications, and seamless
                  workflow integration with your existing Discord server.
                </p>
              </div>
              <div className="rounded-lg bg-foxhole-neutral-50 p-4">
                <h3 className="font-semibold text-foxhole-neutral-900 mb-2">Real-time Analytics</h3>
                <p className="text-sm text-foxhole-neutral-600">
                  Track participation patterns, operation success rates, and
                  optimize your coordination strategies with data-driven insights.
                </p>
              </div>
              <div className="rounded-lg bg-foxhole-neutral-50 p-4">
                <h3 className="font-semibold text-foxhole-neutral-900 mb-2">Multi-Regiment Support</h3>
                <p className="text-sm text-foxhole-neutral-600">
                  Built for large-scale operations involving multiple regiments,
                  with advanced coordination and communication tools.
                </p>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-foxhole-neutral-900 mb-4">Built for the Community</h2>
            <p className="text-foxhole-neutral-600 mb-4">
              This platform was born from frustration during actual operations. We're not just developers
              building another SaaS tool - we're active Foxhole players who understand the tactical
              importance of proper coordination.
            </p>
            <p className="text-foxhole-neutral-600 mb-6">
              Every feature has been battle-tested in real operations with regiments like 11e,
              ensuring that what we build actually solves the problems you face.
            </p>

            <h2 className="text-2xl font-bold text-foxhole-neutral-900 mb-4">Technology Stack</h2>
            <p className="text-foxhole-neutral-600 mb-4">
              Built with modern, scalable technologies for reliability and performance:
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              <div className="text-center p-3 bg-foxhole-neutral-50 rounded">
                <div className="font-medium text-foxhole-neutral-900">Next.js 15</div>
                <div className="text-xs text-foxhole-neutral-600">React Framework</div>
              </div>
              <div className="text-center p-3 bg-foxhole-neutral-50 rounded">
                <div className="font-medium text-foxhole-neutral-900">TypeScript</div>
                <div className="text-xs text-foxhole-neutral-600">Type Safety</div>
              </div>
              <div className="text-center p-3 bg-foxhole-neutral-50 rounded">
                <div className="font-medium text-foxhole-neutral-900">PostgreSQL</div>
                <div className="text-xs text-foxhole-neutral-600">Database</div>
              </div>
              <div className="text-center p-3 bg-foxhole-neutral-50 rounded">
                <div className="font-medium text-foxhole-neutral-900">Redis</div>
                <div className="text-xs text-foxhole-neutral-600">Real-time</div>
              </div>
            </div>

            <div className="text-center mt-8">
              <Link href="/demo" className="btn-primary bg-foxhole-colonial-primary hover:bg-foxhole-colonial-600 mr-4">
                See It In Action
              </Link>
              <Link href="/register" className="btn-secondary">
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}