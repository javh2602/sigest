import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  query,
  where,
  orderBy,
  limit,
  getCountFromServer
} from 'firebase/firestore'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { db } from '@/firebase/config'
import { getSecondaryAuth } from '@/utils/firebaseAuth'

export const getStudentsWithoutProject = async () => {
  const studentsQuery = query(collection(db, 'users'), where('role', '==', 'Estudiante'))
  const studentsSnapshot = await getDocs(studentsQuery)
  const students = studentsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))

  const projectsQuery = query(collection(db, 'projects'))
  const projectsSnapshot = await getDocs(projectsQuery)
  const studentIdsWithProject = new Set(
    projectsSnapshot.docs.map(doc => doc.data().studentId)
  )

  return students.filter(student => !studentIdsWithProject.has(student.id))
}

export const getUsersByRole = async (role) => {
  const q = query(collection(db, 'users'), where('role', '==', role))
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
}

export const fetchUserByUid = async (uid) => {
  if (!uid) return null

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
}

export const fetchUsers = async (page = 1, searchTerm = '', pageSize = 10) => {
  const allQuery = query(
    collection(db, 'users'),
    orderBy('fullNameLower', 'asc')
  )
  const allSnapshot = await getDocs(allQuery)
  let allUsers = allSnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }))

  if (searchTerm) {
    const searchLower = searchTerm.toLowerCase().trim()
    allUsers = allUsers.filter(user => {
      const fullNameLower = (user.fullName || '').toLowerCase()
      const nameWords = fullNameLower.split(/\s+/)
      const nameMatches = nameWords.some(word => word.includes(searchLower))

      const cedulaMatches = (user.cedula || '').includes(searchTerm.trim())

      return nameMatches || cedulaMatches
    })
  }

  const totalUsers = allUsers.length
  const totalPages = Math.ceil(totalUsers / pageSize)
  const offset = (page - 1) * pageSize

  const startIndex = offset
  const endIndex = Math.min(startIndex + pageSize, totalUsers)
  const users = allUsers.slice(startIndex, endIndex)

  return {
    users,
    pagination: {
      currentPage: page,
      pageSize,
      totalUsers,
      totalPages,
      hasMore: page < totalPages,
      hasPrevious: page > 1
    }
  }
}

export const fetchUsersByRole = async (roles = [], page = 1, searchTerm = '', pageSize = 10) => {
  let baseQuery

  if (roles.length === 1) {
    baseQuery = query(
      collection(db, 'users'),
      where('role', '==', roles[0])
    )
  } else if (roles.length > 1) {
    baseQuery = query(
      collection(db, 'users'),
      where('role', 'in', roles)
    )
  } else {
    baseQuery = query(
      collection(db, 'users')
    )
  }

  const snapshot = await getDocs(baseQuery)
  let filteredUsers = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }))

  filteredUsers.sort((a, b) => {
    const na = (a.fullNameLower || '').toLowerCase();
    const nb = (b.fullNameLower || '').toLowerCase();
    if (na < nb) return -1;
    if (na > nb) return 1;
    return 0;
  })

  if (searchTerm) {
    const searchLower = searchTerm.toLowerCase().trim()
    filteredUsers = filteredUsers.filter(user => {
      const fullNameLower = (user.fullName || '').toLowerCase()
      const nameWords = fullNameLower.split(/\s+/)
      const nameMatches = nameWords.some(word => word.includes(searchLower))

      const cedulaMatches = (user.cedula || '').includes(searchTerm.trim())

      return nameMatches || cedulaMatches
    })
  }

  const totalUsers = filteredUsers.length
  const totalPages = Math.ceil(totalUsers / pageSize)
  const offset = (page - 1) * pageSize

  const startIndex = offset
  const endIndex = Math.min(startIndex + pageSize, totalUsers)
  const users = filteredUsers.slice(startIndex, endIndex)

  return {
    users,
    pagination: {
      currentPage: page,
      pageSize,
      totalUsers,
      totalPages,
      hasMore: page < totalPages,
      hasPrevious: page > 1
    }
  }
}

export const createUser = async (userData) => {
  const secAuth = getSecondaryAuth()
  const cred = await createUserWithEmailAndPassword(secAuth, userData.email, userData.cedula)

  const fullNameParts = userData.fullName.trim().split(/\s+/)
  let nombres = ''
  let apellidos = ''
  
  if (fullNameParts.length >= 4) {
    nombres = `${fullNameParts[0]} ${fullNameParts[1]}`
    apellidos = fullNameParts.slice(2).join(' ')
  } else if (fullNameParts.length === 3) {
    nombres = fullNameParts[0]
    apellidos = `${fullNameParts[1]} ${fullNameParts[2]}`
  } else if (fullNameParts.length === 2) {
    nombres = fullNameParts[0]
    apellidos = fullNameParts[1]
  } else {
    nombres = userData.fullName.trim()
    apellidos = ''
  }

  const userDoc = {
    fullName: userData.fullName,
    fullNameLower: userData.fullNameLower || userData.fullName.trim().toLowerCase(),
    nombres: nombres,
    apellidos: apellidos,
    cedula: userData.cedula,
    email: userData.email,
    phone: userData.phone || '',
    role: userData.role,
    specialty: userData.role === 'Docente' ? userData.specialty || '' : '',
    active: true,
    uid: cred.user.uid,
    image: userData.image || '',
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const docRef = await addDoc(collection(db, 'users'), userDoc)

  await secAuth.signOut()

  return { id: docRef.id, ...userDoc }
}

export const updateUser = async ({ id, ...userData }) => {
  const updateData = {
    fullName: userData.fullName,
    fullNameLower: userData.fullNameLower || userData.fullName.trim().toLowerCase(),
    cedula: userData.cedula,
    phone: userData.phone || '',
    role: userData.role,
    specialty: userData.role === 'Docente' ? userData.specialty || '' : '',
    active: userData.active !== false,
    image: userData.image || '',
    updatedAt: new Date(),
  }

  await updateDoc(doc(db, 'users', id), updateData)
  return { id, ...updateData }
}

export const activateUser = async (userId) => {
  await updateDoc(doc(db, 'users', userId), {
    active: true,
    updatedAt: new Date(),
  })
  return { id: userId, active: true }
}

export const deactivateUser = async (userId) => {
  await updateDoc(doc(db, 'users', userId), {
    active: false,
    updatedAt: new Date(),
  })
  return { id: userId, active: false }
}

export const getUserById = async (id) => {
  const q = query(collection(db, 'users'), where('__name__', '==', id))
  const querySnapshot = await getDocs(q)
  if (querySnapshot.empty) return null
  const docSnap = querySnapshot.docs[0]
  return { id: docSnap.id, ...docSnap.data() }
}
