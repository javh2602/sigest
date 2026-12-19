import { useToast } from 'primevue/usetoast'

export const useNotifications = () => {
  const toast = useToast()

  const TYPES = {
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warn',
    INFO: 'info'
  }

  const showNotification = (severity, summary, detail, life = 5000) => {
    try {
      toast.add({
        severity,
        summary,
        detail,
        life
      })
    } catch (error) {
      console.error('Error showing notification:', error)
    }
  }

  const showSuccess = (message, duration = 5000) => {
    showNotification(TYPES.SUCCESS, 'Éxito', message, duration)
  }

  const showError = (message, duration = 5000) => {
    showNotification(TYPES.ERROR, 'Error', message, duration)
  }

  const showWarning = (message, duration = 5000) => {
    showNotification(TYPES.WARNING, 'Advertencia', message, duration)
  }

  const showInfo = (message, duration = 5000) => {
    showNotification(TYPES.INFO, 'Información', message, duration)
  }

  return {
    TYPES,
    showNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo
  }
}
