import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp
} from 'firebase/firestore'
import { db } from '@/firebase/config'
import { getCurrentTimestamp, calculateExpirationTimestamp } from '@/utils/dateUtils'

const COLLECTION_NAME = 'profileTribunals'

export const createProfileTribunal = async (profileData, tribunalData) => {
  try {
    const profileTribunalData = {
      profileId: profileData.id,
      topicTitle: profileData.topicTitle || '',
      studentId: profileData.studentId || '',
      fullName: profileData.fullName || '',
      career: profileData.career || '',
      modalidad: profileData.modalidad || '',
      graduationDate: profileData.graduationDate || null,
      tutorId: profileData.tutorId || '',
      tutor: profileData.tutor || '',

      tribunal1Id: tribunalData.tribunal1Id,
      tribunal1: tribunalData.tribunal1,
      tribunal1Approved: 'pending',

      tribunal2Id: tribunalData.tribunal2Id,
      tribunal2: tribunalData.tribunal2,
      tribunal2Approved: 'pending',

      generalStatus: 'pending',

      status: 'active',
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
      tribunalsAssignedAt: getCurrentTimestamp(),
      assignmentDate: getCurrentTimestamp(),
      expirationDate: calculateExpirationTimestamp()
    }

    const docRef = await addDoc(
      collection(db, COLLECTION_NAME),
      profileTribunalData
    )

    console.log('Tribunal de perfil creado:', docRef.id)
    return docRef.id
  } catch (error) {
    console.error('Error creando tribunal de perfil:', error)
    throw error
  }
}

export const updateTribunal1Approval = async (
  profileTribunalId,
  approvalStatus
) => {
  try {
    const docRef = doc(db, COLLECTION_NAME, profileTribunalId)
    const docSnap = await getDoc(docRef)

    if (!docSnap.exists()) {
      throw new Error('Profile tribunal no encontrado')
    }

    const currentData = docSnap.data()
    const updateData = {
      tribunal1Approved: approvalStatus,
      tribunal1ApprovedAt:
        approvalStatus === 'approved' ? Timestamp.now() : null,
      updatedAt: Timestamp.now()
    }

    if (
      approvalStatus === 'approved' &&
      currentData.tribunal2Approved === 'approved'
    ) {
      updateData.generalStatus = 'approved'
      updateData.generalApprovedAt = Timestamp.now()
    }

    await updateDoc(docRef, updateData)
    console.log('Aprobación de tribunal 1 actualizada')
  } catch (error) {
    console.error('Error actualizando aprobación de tribunal 1:', error)
    throw error
  }
}

export const updateTribunal2Approval = async (
  profileTribunalId,
  approvalStatus
) => {
  try {
    const docRef = doc(db, COLLECTION_NAME, profileTribunalId)
    const docSnap = await getDoc(docRef)

    if (!docSnap.exists()) {
      throw new Error('Profile tribunal no encontrado')
    }

    const currentData = docSnap.data()
    const updateData = {
      tribunal2Approved: approvalStatus,
      tribunal2ApprovedAt:
        approvalStatus === 'approved' ? Timestamp.now() : null,
      updatedAt: Timestamp.now()
    }

    if (
      approvalStatus === 'approved' &&
      currentData.tribunal1Approved === 'approved'
    ) {
      updateData.generalStatus = 'approved'
      updateData.generalApprovedAt = Timestamp.now()
    }

    await updateDoc(docRef, updateData)
    console.log('Aprobación de tribunal 2 actualizada')
  } catch (error) {
    console.error('Error actualizando aprobación de tribunal 2:', error)
    throw error
  }
}

export const fetchProfileTribunals = async (filters = {}) => {
  try {
    let q = collection(db, COLLECTION_NAME)
    const constraints = [where('status', '==', 'active')]

    if (filters.tribunal1Id) {
      constraints.push(where('tribunal1Id', '==', filters.tribunal1Id))
    }

    if (filters.tribunal2Id) {
      constraints.push(where('tribunal2Id', '==', filters.tribunal2Id))
    }

    if (filters.generalStatus) {
      constraints.push(where('generalStatus', '==', filters.generalStatus))
    }

    if (filters.tribunal1Approved) {
      constraints.push(
        where('tribunal1Approved', '==', filters.tribunal1Approved)
      )
    }

    if (filters.tribunal2Approved) {
      constraints.push(
        where('tribunal2Approved', '==', filters.tribunal2Approved)
      )
    }

    constraints.push(orderBy('createdAt', 'desc'))

    q = query(q, ...constraints)
    const querySnapshot = await getDocs(q)

    const profileTribunals = []
    querySnapshot.forEach(doc => {
      profileTribunals.push({
        id: doc.id,
        ...doc.data()
      })
    })

    return profileTribunals
  } catch (error) {
    console.error('Error obteniendo profile tribunals:', error)
    throw error
  }
}

export const fetchProfileTribunalsByDocente = async docenteId => {
  try {
    const q1 = query(
      collection(db, COLLECTION_NAME),
      where('status', '==', 'active'),
      where('tribunal1Id', '==', docenteId),
      orderBy('createdAt', 'desc')
    )

    const q2 = query(
      collection(db, COLLECTION_NAME),
      where('status', '==', 'active'),
      where('tribunal2Id', '==', docenteId),
      orderBy('createdAt', 'desc')
    )

    const [snapshot1, snapshot2] = await Promise.all([
      getDocs(q1),
      getDocs(q2)
    ])

    const profileTribunals = []
    const seenIds = new Set()

    snapshot1.forEach(doc => {
      if (!seenIds.has(doc.id)) {
        seenIds.add(doc.id)
        profileTribunals.push({
          id: doc.id,
          ...doc.data(),
          tribunalRole: 'tribunal1'
        })
      }
    })

    snapshot2.forEach(doc => {
      if (!seenIds.has(doc.id)) {
        seenIds.add(doc.id)
        profileTribunals.push({
          id: doc.id,
          ...doc.data(),
          tribunalRole: 'tribunal2'
        })
      }
    })

    profileTribunals.sort((a, b) => {
      const dateA = a.createdAt?.toDate() || new Date(0)
      const dateB = b.createdAt?.toDate() || new Date(0)
      return dateB - dateA
    })

    return profileTribunals
  } catch (error) {
    console.error('Error obteniendo profile tribunals por docente:', error)
    throw error
  }
}

export const hasAssignedTribunals = async profileId => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('profileId', '==', profileId),
      where('status', '==', 'active')
    )

    const querySnapshot = await getDocs(q)
    return !querySnapshot.empty
  } catch (error) {
    console.error('Error verificando tribunales asignados:', error)
    throw error
  }
}

export const getProfileTribunalByProfileId = async profileId => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('profileId', '==', profileId),
      where('status', '==', 'active')
    )

    const querySnapshot = await getDocs(q)
    if (querySnapshot.empty) return null

    const doc = querySnapshot.docs[0]
    return {
      id: doc.id,
      ...doc.data()
    }
  } catch (error) {
    console.error('Error obteniendo tribunal del perfil:', error)
    throw error
  }
}

export const updateBorradorTribunal1Approval = async (profileTribunalId, approvalStatus) => {
  try {
    const docRef = doc(db, COLLECTION_NAME, profileTribunalId)
    const docSnap = await getDoc(docRef)
    if (!docSnap.exists()) throw new Error('Profile tribunal no encontrado')

    const currentData = docSnap.data()
    const updateData = {
      borradorTribunal1Approved: approvalStatus,
      borradorTribunal1ApprovedAt: approvalStatus === 'approved' ? Timestamp.now() : null,
      updatedAt: Timestamp.now()
    }

    if (approvalStatus === 'approved' && currentData.borradorTribunal2Approved === 'approved') {
      updateData.borradorGeneralStatus = 'approved'
      updateData.borradorGeneralApprovedAt = Timestamp.now()
    }

    await updateDoc(docRef, updateData)
  } catch (error) {
    console.error('Error actualizando aprobación de borrador tribunal 1:', error)
    throw error
  }
}

export const updateBorradorTribunal2Approval = async (profileTribunalId, approvalStatus) => {
  try {
    const docRef = doc(db, COLLECTION_NAME, profileTribunalId)
    const docSnap = await getDoc(docRef)
    if (!docSnap.exists()) throw new Error('Profile tribunal no encontrado')

    const currentData = docSnap.data()
    const updateData = {
      borradorTribunal2Approved: approvalStatus,
      borradorTribunal2ApprovedAt: approvalStatus === 'approved' ? Timestamp.now() : null,
      updatedAt: Timestamp.now()
    }

    if (approvalStatus === 'approved' && currentData.borradorTribunal1Approved === 'approved') {
      updateData.borradorGeneralStatus = 'approved'
      updateData.borradorGeneralApprovedAt = Timestamp.now()
    }

    await updateDoc(docRef, updateData)
  } catch (error) {
    console.error('Error actualizando aprobación de borrador tribunal 2:', error)
    throw error
  }
}
