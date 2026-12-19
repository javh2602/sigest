export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const isValidPhone = (phone) => {
  const phoneRegex = /^(\+34|0034|34)?[6789]\d{8}$/
  return phoneRegex.test(phone.replace(/\s/g, ''))
}

export const isValidPassword = (password, minLength = 8) => {
  if (password.length < minLength) return false

  const hasUpperCase = /[A-Z]/.test(password)
  const hasLowerCase = /[a-z]/.test(password)
  const hasNumbers = /\d/.test(password)

  return hasUpperCase && hasLowerCase && hasNumbers
}

export const isValidUrl = (url) => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

export const isRequired = (value) => {
  if (typeof value === 'string') {
    return value.trim().length > 0
  }
  return value !== null && value !== undefined
}

export const hasMinLength = (value, minLength) => {
  return typeof value === 'string' && value.length >= minLength
}

export const hasMaxLength = (value, maxLength) => {
  return typeof value === 'string' && value.length <= maxLength
}

export const isNumber = (value) => {
  return !isNaN(parseFloat(value)) && isFinite(value)
}

export const isPositiveNumber = (value) => {
  return isNumber(value) && parseFloat(value) > 0
}

export const isInRange = (value, min, max) => {
  const num = parseFloat(value)
  return isNumber(value) && num >= min && num <= max
}

export const createValidator = (rules) => {
  return (data) => {
    const errors = {}

    for (const [field, fieldRules] of Object.entries(rules)) {
      const value = data[field]

      for (const rule of fieldRules) {
        if (typeof rule === 'function') {
          const result = rule(value, data)
          if (result !== true) {
            errors[field] = result
            break
          }
        }
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  }
}

export const rules = {
  required: (message = 'Este campo es requerido') => (value) =>
    isRequired(value) || message,

  email: (message = 'Email no válido') => (value) =>
    !value || isValidEmail(value) || message,

  phone: (message = 'Teléfono no válido') => (value) =>
    !value || isValidPhone(value) || message,

  password: (message = 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número') => (value) =>
    !value || isValidPassword(value) || message,

  minLength: (min, message) => (value) =>
    !value || hasMinLength(value, min) || message || `Mínimo ${min} caracteres`,

  maxLength: (max, message) => (value) =>
    !value || hasMaxLength(value, max) || message || `Máximo ${max} caracteres`,

  number: (message = 'Debe ser un número válido') => (value) =>
    !value || isNumber(value) || message,

  positive: (message = 'Debe ser un número positivo') => (value) =>
    !value || isPositiveNumber(value) || message,

  pattern: (regex, message) => (value) =>
    !value || regex.test(value) || message
}

export const required = rules.required;
