'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function DemoRedirectPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to a specific demo operation
    router.push('/join/heartlands-demo-2024')
  }, [router])

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-400">Loading demo operation...</p>
      </div>
    </div>
  )
}