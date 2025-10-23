'use client'

export function TestButton() {
  const handleClick = () => {
    console.log('Test button clicked')
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-white"
    >
      Test Button
    </button>
  )
}