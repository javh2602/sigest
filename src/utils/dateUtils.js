import { Timestamp } from 'firebase/firestore'

export const formatDate = (date, locale = 'es-ES') => {
  if (!date) return ''

  let dateObj
  try {
    if (date && typeof date.toDate === 'function') {
      dateObj = date.toDate()
    } else if (date && typeof date.seconds === 'number') {
      dateObj = new Date(date.seconds * 1000)
    } else if (date instanceof Date) {
      dateObj = date
    } else {
      dateObj = new Date(date)
    }

    if (isNaN(dateObj.getTime())) {
      return ''
    }

    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(dateObj)
  } catch (error) {
    console.warn('Error formatting date:', error)
    return ''
  }
}

export const formatDateTime = (date, locale = 'es-ES') => {
  if (!date) return ''

  let dateObj
  try {
    if (date && typeof date.toDate === 'function') {
      dateObj = date.toDate()
    } else if (date && typeof date.seconds === 'number') {
      dateObj = new Date(date.seconds * 1000)
    } else if (date instanceof Date) {
      dateObj = date
    } else {
      dateObj = new Date(date)
    }

    if (isNaN(dateObj.getTime())) {
      return ''
    }

    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(dateObj)
  } catch (error) {
    console.warn('Error formatting datetime:', error)
    return ''
  }
}

export const formatRelativeTime = (date, locale = 'es-ES') => {
  if (!date) return ''

  const dateObj = date instanceof Date ? date : new Date(date)
  const now = new Date()
  const diffInSeconds = Math.floor((now - dateObj) / 1000)

  if (diffInSeconds < 60) return 'Hace un momento'
  if (diffInSeconds < 3600) return `Hace ${Math.floor(diffInSeconds / 60)} minutos`
  if (diffInSeconds < 86400) return `Hace ${Math.floor(diffInSeconds / 3600)} horas`
  if (diffInSeconds < 2592000) return `Hace ${Math.floor(diffInSeconds / 86400)} días`

  return formatDate(dateObj, locale)
}

export const isValidDate = (date) => {
  const dateObj = date instanceof Date ? date : new Date(date)
  return dateObj instanceof Date && !isNaN(dateObj)
}

export const isDateBefore = (date1, date2) => {
  return new Date(date1) < new Date(date2)
}

export const isDateAfter = (date1, date2) => {
  return new Date(date1) > new Date(date2)
}

export const addDays = (date, days) => {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export const subtractDays = (date, days) => {
  return addDays(date, -days)
}

export const getDaysBetween = (date1, date2) => {
  const oneDay = 24 * 60 * 60 * 1000
  const firstDate = new Date(date1)
  const secondDate = new Date(date2)

  return Math.round(Math.abs((firstDate - secondDate) / oneDay))
}

export const getCurrentTimestamp = () => {
  return Timestamp.now()
}

export const calculateExpirationTimestamp = (assignmentTimestamp = null) => {
  const startTimestamp = assignmentTimestamp || Timestamp.now()

  const startDate = startTimestamp.toDate()

  const expirationDate = new Date(startDate)

  expirationDate.setDate(expirationDate.getDate() + 13)

  expirationDate.setHours(23, 59, 59, 999)

  return Timestamp.fromDate(expirationDate)
}

export const getBoliviaDate = () => {
  return Timestamp.now().toDate()
}

export const calculateExpirationDate = (startDate = null) => {
  const timestamp = startDate ? Timestamp.fromDate(startDate) : Timestamp.now()
  return calculateExpirationTimestamp(timestamp).toDate()
}

export const getBoliviaDateISO = () => {
  const date = Timestamp.now().toDate()
  return date.toISOString().split('T')[0]
}

export const calculateDaysRemaining = (dueDate) => {
  if (!dueDate) return 0

  let due
  if (dueDate && typeof dueDate.toDate === 'function') {
    due = dueDate.toDate()
  } else if (dueDate && typeof dueDate.seconds === 'number') {
    due = new Date(dueDate.seconds * 1000)
  } else {
    due = new Date(dueDate)
  }

  const now = new Date()
  due.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)

  const diffTime = due - now
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

export const getUrgencyLevel = (daysRemaining) => {
  if (daysRemaining <= 3) return 'critical'
  if (daysRemaining <= 7) return 'warning'
  return 'normal'
}
