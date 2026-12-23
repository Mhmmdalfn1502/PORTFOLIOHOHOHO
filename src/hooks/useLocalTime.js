import { useEffect, useState } from 'react'

function formatBogorTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    return ''
  }
}

export function useLocalTime() {
  const [time, setTime] = useState(formatBogorTime)

  useEffect(() => {
    const id = window.setInterval(() => setTime(formatBogorTime()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return time
}
