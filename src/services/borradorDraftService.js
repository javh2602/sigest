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

const COLLECTION_NAME = 'draftTribunalSubmissions'

export const createBorradorDraft = async draftData => {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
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
    console.error('Error creating borrador draft:', error)
    throw error
  }
}

export const getBorradorDraftsByProfileTribunalId = async profileTribunalId => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('profileTribunalId', '==', profileTribunalId),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error('Error getting borrador drafts:', error)
    throw error
  }
}

export const getBorradorDraftsByStudentId = async studentId => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('studentId', '==', studentId),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (error) {
    console.error('Error getting borrador drafts by student:', error)
    throw error
  }
}

export const markBorradorDraftAsReviewedByTribunal = async (draftId, tribunalRole) => {
  try {
    const draftRef = doc(db, COLLECTION_NAME, draftId)
    const draftSnap = await getDoc(draftRef)

    if (!draftSnap.exists()) {
      throw new Error('Borrador draft not found')
    }

    const draftData = draftSnap.data()
    const updateData = {
      updatedAt: Timestamp.now()
    }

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
    console.error('Error marking borrador draft as reviewed:', error)
    throw error
  }
}

export const getBorradorDraftById = async draftId => {
  try {
    const draftRef = doc(db, COLLECTION_NAME, draftId)
    const draftSnap = await getDoc(draftRef)
    if (!draftSnap.exists()) return null
    return { id: draftSnap.id, ...draftSnap.data() }
  } catch (error) {
    console.error('Error getting borrador draft by id:', error)
    throw error
  }
}
