import { ref, computed, onMounted, nextTick, getCurrentInstance } from 'vue'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { auth, db } from '@/firebase/config'

const user = ref(null)
const loading = ref(true)
const error = ref(null)
let authListenerInitialized = false

const getUserFromStorage = () => {
  try {
    const userData = sessionStorage.getItem('user')
    return userData ? JSON.parse(userData) : null
  } catch (err) {
    console.error('Error al leer datos del usuario desde sessionStorage:', err)
    return null
  }
}

const saveUserToStorage = (userData) => {
  try {
    sessionStorage.setItem('user', JSON.stringify(userData))
  } catch (err) {
    console.error('Error al guardar datos del usuario en sessionStorage:', err)
  }
}

const clearUserFromStorage = () => {
  try {
    sessionStorage.removeItem('user')
  } catch (err) {
    console.error('Error al limpiar datos del usuario de sessionStorage:', err)
  }
}

const getUserFirestoreData = async (uid) => {
  try {
    const q = query(
      collection(db, 'users'),
      where('uid', '==', uid)
    )
    const querySnapshot = await getDocs(q)

    if (querySnapshot.empty) return null

    const userDoc = querySnapshot.docs[0]
    return {
      id: userDoc.id,
      ...userDoc.data()
    }
  } catch (err) {
    console.error('Error al obtener datos del usuario de Firestore:', err)
    return null
  }
}

const combineUserData = (firebaseUser, firestoreData) => {
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    emailVerified: firebaseUser.emailVerified,
    displayName: firebaseUser.displayName,
    photoURL: firebaseUser.photoURL,
    id: firestoreData?.id || '',
    fullName: firestoreData?.fullName || '',
    nombres: firestoreData?.nombres || '',
    apellidos: firestoreData?.apellidos || '',
    cedula: firestoreData?.cedula || '',
    phone: firestoreData?.phone || '',
    role: firestoreData?.role || '',
    active: firestoreData?.active || false,
    image: firestoreData?.image || firebaseUser.photoURL || '',
    createdAt: firestoreData?.createdAt,
    updatedAt: firestoreData?.updatedAt,
    _lastUpdated: Date.now()
  }
}

export const useAuth = () => {
  const initAuthListener = () => {
    if (authListenerInitialized) return
    authListenerInitialized = true

    const storedUser = getUserFromStorage()
    if (storedUser) {
      user.value = storedUser
      loading.value = false
    }

    onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const currentStored = getUserFromStorage()
        if (!currentStored || currentStored.uid !== firebaseUser.uid) {
          const firestoreData = await getUserFirestoreData(firebaseUser.uid)
          const combinedUserData = combineUserData(firebaseUser, firestoreData)
          saveUserToStorage(combinedUserData)
          user.value = combinedUserData
        } else {
          user.value = currentStored
        }
      } else {
        clearUserFromStorage()
        user.value = null
      }
      loading.value = false
    })
  }

  const login = async (email, password) => {
    try {
      loading.value = true
      error.value = null
      const userCredential = await signInWithEmailAndPassword(auth, email, password)

      const firestoreData = await getUserFirestoreData(userCredential.user.uid)

      const combinedUserData = combineUserData(userCredential.user, firestoreData)
      saveUserToStorage(combinedUserData)

      user.value = combinedUserData
      return userCredential
    } catch (err) {
      error.value = getErrorMessage(err.code)
      throw err
    } finally {
      loading.value = false
    }
  }

  const checkUserActive = () => {
    const currentUser = getUserFromStorage()
    return currentUser ? currentUser.active : false
  }

  const register = async (email, password, displayName) => {
    try {
      loading.value = true
      error.value = null
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)

      if (displayName) {
        await updateProfile(userCredential.user, { displayName })
      }

      user.value = userCredential.user
      return userCredential
    } catch (err) {
      error.value = getErrorMessage(err.code)
      throw err
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      await signOut(auth)
      clearUserFromStorage()
      user.value = null
    } catch (err) {
      error.value = getErrorMessage(err.code)
      throw err
    }
  }

  const resetPassword = async (email) => {
    try {
      loading.value = true
      error.value = null

      if (!auth || !auth.app) {
        throw new Error('Firebase no está configurado correctamente')
      }

      const actionCodeSettings = {
        url: `${window.location.origin}/login`,
        handleCodeInApp: false,
      }

      await sendPasswordResetEmail(auth, email, actionCodeSettings)
      return true
    } catch (err) {
      console.error('Error en resetPassword:', err)
      error.value = getErrorMessage(err.code)
      throw err
    } finally {
      loading.value = false
    }
  }

  const getErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 'auth/user-not-found':
        return 'No existe una cuenta con este correo electrónico';
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'Credenciales incorrectas';
      case 'auth/invalid-email':
        return 'El formato del email es inválido';
      case 'auth/too-many-requests':
        return 'Demasiados intentos fallidos. Intenta más tarde';
      case 'auth/network-request-failed':
        return 'Error de conexión. Verifica tu internet';
      case 'auth/email-already-in-use':
        return 'El email ya está en uso';
      case 'auth/weak-password':
        return 'La contraseña es muy débil';
      case 'auth/user-disabled':
        return 'Esta cuenta ha sido deshabilitada';
      case 'auth/operation-not-allowed':
        return 'Esta operación no está permitida';
      case 'auth/invalid-action-code':
        return 'El enlace de recuperación no es válido o ha expirado';
      case 'auth/expired-action-code':
        return 'El enlace de recuperación ha expirado';
      case 'auth/missing-android-pkg-name':
      case 'auth/missing-continue-uri':
      case 'auth/missing-ios-bundle-id':
      case 'auth/invalid-continue-uri':
        return 'Error de configuración. Contacta al administrador';
      default:
        console.error('Error code not handled:', errorCode)
        return 'Error al procesar la solicitud. Intenta nuevamente';
    }
  }

  if (getCurrentInstance()) {
    onMounted(() => {
      initAuthListener()
    })
  } else {
    initAuthListener()
  }

  const refreshUser = async () => {
    await nextTick()
    if (auth.currentUser) {
      const firestoreData = await getUserFirestoreData(auth.currentUser.uid)
      const combinedUserData = combineUserData(auth.currentUser, firestoreData)
      saveUserToStorage(combinedUserData)
      user.value = combinedUserData
    }
  }

  const getCurrentUser = () => {
    return getUserFromStorage()
  }

  return {
    user: computed(() => user.value),
    loading: computed(() => loading.value),
    error: computed(() => error.value),
    isAuthenticated: computed(() => !!user.value),
    login,
    register,
    logout,
    resetPassword,
    refreshUser,
    getCurrentUser,
    checkUserActive,
    getErrorMessage
  }
}
