import { getAuth } from 'firebase/auth'
import { initializeApp } from 'firebase/app'

let secondaryApp = null
let secondaryAuth = null

export const getSecondaryAuth = () => {
  if (!secondaryApp) {
    const firebaseConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    }
    secondaryApp = initializeApp(firebaseConfig, 'Secondary')
    secondaryAuth = getAuth(secondaryApp)
  }
  return secondaryAuth
}
