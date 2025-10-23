'use client'

import Link from 'next/link'
import { IncrementalRegistrationForm } from '@/components/forms/IncrementalRegistrationForm'

export default function RegisterPage() {
  const handleSignupComplete = (data: any) => {
    console.log('Registration completed with data:', data)
    alert('Welcome to Foxhole Ops! Your account has been created. In production, this would log you in and redirect to your dashboard.')
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">FH</span>
              </div>
              <Link href="/" className="text-xl font-bold text-white hover:text-blue-400">
                Foxhole Ops
              </Link>
            </div>
            <nav className="flex items-center space-x-4">
              <Link href="/operations" className="text-gray-300 hover:text-white transition-colors">
                Operations
              </Link>
              <Link href="/login" className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-colors">
                Already have an account?
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">Create Your Account</h1>
          <p className="mt-2 text-gray-400">
            Join Foxhole Ops and start coordinating better operations with your regiment
          </p>
        </div>

        {/* Benefits Section */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-lg bg-gray-900 p-4 shadow-sm border border-gray-700">
            <div className="flex items-center mb-2">
              <div className="h-5 w-5 flex-none rounded-full bg-blue-500 mr-2" />
              <h3 className="font-medium text-white">Smart Role Matching</h3>
            </div>
            <p className="text-sm text-gray-400">
              Get matched to operations based on your preferences and experience
            </p>
          </div>

          <div className="rounded-lg bg-gray-900 p-4 shadow-sm border border-gray-700">
            <div className="flex items-center mb-2">
              <div className="h-5 w-5 flex-none rounded-full bg-purple-500 mr-2" />
              <h3 className="font-medium text-white">Discord Integration</h3>
            </div>
            <p className="text-sm text-gray-400">
              Seamless connection with your existing Discord communities
            </p>
          </div>

          <div className="rounded-lg bg-gray-900 p-4 shadow-sm border border-gray-700">
            <div className="flex items-center mb-2">
              <div className="h-5 w-5 flex-none rounded-full bg-green-500 mr-2" />
              <h3 className="font-medium text-white">Operation History</h3>
            </div>
            <p className="text-sm text-gray-400">
              Track your participation and build your reputation
            </p>
          </div>
        </div>

        {/* Signup Form */}
        <div className="rounded-lg bg-gray-900 shadow-sm border border-gray-700 p-6">
          <IncrementalRegistrationForm onComplete={handleSignupComplete} />
        </div>

        {/* Help Text */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-400">
            Need help?{' '}
            <Link href="#" className="font-medium text-blue-400 hover:text-blue-300">
              Contact support
            </Link>{' '}
            or{' '}
            <Link href="/join/demo" className="font-medium text-blue-400 hover:text-blue-300">
              try the demo
            </Link>
          </p>
          <p className="mt-2 text-xs text-gray-500">
            By creating an account, you agree to our{' '}
            <Link href="#" className="font-medium text-blue-400 hover:text-blue-300">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link href="#" className="font-medium text-blue-400 hover:text-blue-300">
              Privacy Policy
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}