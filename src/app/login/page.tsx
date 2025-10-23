'use client'

import Link from 'next/link'

export default function LoginPage() {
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
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8">
          <div>
            <div className="mx-auto h-12 w-12 flex items-center justify-center">
              {/* Discord Icon */}
              <svg className="h-8 w-8 text-[#5865F2]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
              </svg>
            </div>
            <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-foxhole-neutral-900">
              Sign in to your account
            </h2>
            <p className="mt-2 text-center text-sm text-foxhole-neutral-600">
              Connect with Discord to access operations management
            </p>
          </div>

          <div className="space-y-6">
            {/* Discord Login Button */}
            <div>
              <button
                type="button"
                className="group relative flex w-full justify-center rounded-md bg-[#5865F2] py-3 px-4 text-sm font-medium text-white hover:bg-[#4752C4] focus:outline-none focus:ring-2 focus:ring-[#5865F2] focus:ring-offset-2 transition-colors"
                onClick={() => {
                  // TODO: Implement Discord OAuth flow
                  alert('Discord OAuth integration coming soon! This will redirect to Discord for authentication.')
                }}
              >
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
                  </svg>
                </span>
                Continue with Discord
              </button>
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-foxhole-neutral-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-foxhole-neutral-50 px-2 text-foxhole-neutral-500">Why Discord?</span>
              </div>
            </div>

            {/* Info Cards */}
            <div className="space-y-3">
              <div className="rounded-lg bg-white p-4 shadow-sm border border-foxhole-neutral-200">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-foxhole-colonial-primary">
                      <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-foxhole-neutral-900">Seamless Integration</h3>
                    <p className="text-sm text-foxhole-neutral-600">
                      Works with your existing Discord server and roles
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-white p-4 shadow-sm border border-foxhole-neutral-200">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-foxhole-warden-primary">
                      <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-foxhole-neutral-900">Secure Authentication</h3>
                    <p className="text-sm text-foxhole-neutral-600">
                      No passwords to remember, OAuth 2.0 security
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-white p-4 shadow-sm border border-foxhole-neutral-200">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-foxhole-neutral-500">
                      <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-foxhole-neutral-900">Automatic Notifications</h3>
                    <p className="text-sm text-foxhole-neutral-600">
                      Get operation updates directly in Discord
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Links */}
            <div className="text-center space-y-2">
              <p className="text-sm text-foxhole-neutral-600">
                Don't have a Discord account?{' '}
                <a
                  href="https://discord.com/register"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foxhole-colonial-primary hover:text-foxhole-colonial-600"
                >
                  Create one here
                </a>
              </p>
              <p className="text-xs text-foxhole-neutral-500">
                By continuing, you agree to our{' '}
                <Link href="#" className="font-medium text-foxhole-colonial-primary hover:text-foxhole-colonial-600">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="#" className="font-medium text-foxhole-colonial-primary hover:text-foxhole-colonial-600">
                  Privacy Policy
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}