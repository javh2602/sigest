import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  updateDoc,
  doc,
  Timestamp,
  getDoc
} from 'firebase/firestore'
import { db } from '@/firebase/config'

const DRAFTS_COLLECTION = 'publicDefenseTribunalSubmissions'
const PUBLIC_DEFENSES_COLLECTION = 'publicDefenses'

export const createDefensaPublicaTribunalDraft = async draftData => {
  try {
    const docRef = await addDoc(collection(db, DRAFTS_COLLECTION), {
      ...draftData,
      corrected: false,
      reviewedByRole: null,
      tribunal1Reviewed: false,
      tribunal2Reviewed: false,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    })
    return docRef.id
  } catch (error) {
    console.error('Error creating defensa publica tribunal draft:', error)
    throw error
  }
}

export const getDefensaPublicaTribunalDraftsByPublicDefenseId = async publicDefenseId => {
  try {
    const q = query(
      collection(db, DRAFTS_COLLECTION),
      where('publicDefenseId', '==', publicDefenseId),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error('Error getting defensa publica tribunal drafts:', error)
    throw error
  }
}

export const getDefensaPublicaTribunalDraftsByStudentId = async studentId => {
  try {
    const q = query(
      collection(db, DRAFTS_COLLECTION),
      where('studentId', '==', studentId),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error('Error getting defensa publica tribunal drafts by student:', error)
    throw error
  }
}

export const markDefensaPublicaTribunalDraftAsReviewed = async (draftId, tribunalRole) => {
  try {
    const draftRef = doc(db, DRAFTS_COLLECTION, draftId)
    const draftSnap = await getDoc(draftRef)
    if (!draftSnap.exists()) throw new Error('Draft not found')

    const draftData = draftSnap.data()
    const updateData = { updatedAt: Timestamp.now() }

    if (tribunalRole === 'tribunal1') {
      updateData.tribunal1Reviewed = true
      updateData.tribunal1ReviewedAt = Timestamp.now()
    } else if (tribunalRole === 'tribunal2') {
      updateData.tribunal2Reviewed = true
      updateData.tribunal2ReviewedAt = Timestamp.now()
    }

    const tribunal1Reviewed = tribunalRole === 'tribunal1' ? true : draftData.tribunal1Reviewed
    const tribunal2Reviewed = tribunalRole === 'tribunal2' ? true : draftData.tribunal2Reviewed

    if (tribunal1Reviewed && tribunal2Reviewed) {
      updateData.corrected = true
      updateData.reviewedByRole = 'Tribunales'
      updateData.correctedAt = Timestamp.now()
    }

    await updateDoc(draftRef, updateData)
    return true
  } catch (error) {
    console.error('Error marking defensa publica tribunal draft as reviewed:', error)
    throw error
  }
}

export const updateDefensaTribunal1Approval = async (publicDefenseId, approvalStatus) => {
  try {
    const docRef = doc(db, PUBLIC_DEFENSES_COLLECTION, publicDefenseId)
    const docSnap = await getDoc(docRef)
    if (!docSnap.exists()) throw new Error('Public defense no encontrado')

    const currentData = docSnap.data()
    const updateData = {
      defensaTribunal1Approved: approvalStatus,
      defensaTribunal1ApprovedAt: approvalStatus === 'approved' ? Timestamp.now() : null,
      updatedAt: Timestamp.now()
    }

    if (approvalStatus === 'approved' && currentData.defensaTribunal2Approved === 'approved') {
      updateData.defensaGeneralStatus = 'approved'
      updateData.defensaGeneralApprovedAt = Timestamp.now()
    }

    await updateDoc(docRef, updateData)
  } catch (error) {
    console.error('Error actualizando aprobación de defensa tribunal 1:', error)
    throw error
  }
}

export const updateDefensaTribunal2Approval = async (publicDefenseId, approvalStatus) => {
  try {
    const docRef = doc(db, PUBLIC_DEFENSES_COLLECTION, publicDefenseId)
    const docSnap = await getDoc(docRef)
    if (!docSnap.exists()) throw new Error('Public defense no encontrado')

    const currentData = docSnap.data()
    const updateData = {
      defensaTribunal2Approved: approvalStatus,
      defensaTribunal2ApprovedAt: approvalStatus === 'approved' ? Timestamp.now() : null,
      updatedAt: Timestamp.now()
    }

    if (approvalStatus === 'approved' && currentData.defensaTribunal1Approved === 'approved') {
      updateData.defensaGeneralStatus = 'approved'
      updateData.defensaGeneralApprovedAt = Timestamp.now()
    }

    await updateDoc(docRef, updateData)
  } catch (error) {
    console.error('Error actualizando aprobación de defensa tribunal 2:', error)
    throw error
  }
}

export const getDefensaPublicaTribunalDraftById = async draftId => {
  try {
    const draftRef = doc(db, DRAFTS_COLLECTION, draftId)
    const draftSnap = await getDoc(draftRef)
    if (!draftSnap.exists()) return null
    return { id: draftSnap.id, ...draftSnap.data() }
  } catch (error) {
    console.error('Error getting defensa publica tribunal draft by id:', error)
    throw error
  }
}
