import { db } from '@/firebase/config'
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  getDoc
} from 'firebase/firestore'
import { getCurrentTimestamp, calculateExpirationTimestamp } from '@/utils/dateUtils'

export const createTopic = async (topicData) => {
  try {
    const initialDraft = {
      id: Date.now().toString(),
      title: topicData.topicTitle,
      description: topicData.topicDescription || topicData.topicTitle,
      fileUrl: topicData.documentoFileUrl,
      createdAt: new Date(),
      corrected: false,
      annotations: []
    }

    const docRef = await addDoc(collection(db, 'topics'), {
      ...topicData,
      drafts: [initialDraft],
      createdAt: new Date(),
      updatedAt: new Date()
    })
    return { id: docRef.id, ...topicData, drafts: [initialDraft] }
  } catch (error) {
    console.error('Error creando tema:', error)
    throw error
  }
}

export const getTopicByStudentId = async (studentId) => {
  try {
    const q = query(
      collection(db, 'topics'),
      where('studentId', '==', studentId)
    )
    const querySnapshot = await getDocs(q)

    if (querySnapshot.empty) {
      return null
    }

    const doc = querySnapshot.docs[0]
    return { id: doc.id, ...doc.data() }
  } catch (error) {
    console.error('Error obteniendo tema por estudiante:', error)
    throw error
  }
}

export const getTopicById = async (topicId) => {
  try {
    const docRef = doc(db, 'topics', topicId)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() }
    } else {
      return null
    }
  } catch (error) {
    console.error('Error obteniendo tema:', error)
    throw error
  }
}

export const addTopicDraft = async ({ topicId, draft }) => {
  try {
    const topicRef = doc(db, 'topics', topicId)
    const topicDoc = await getDoc(topicRef)

    if (!topicDoc.exists()) {
      throw new Error('Tema no encontrado')
    }

    const topicData = topicDoc.data()
    const currentDrafts = topicData.drafts || []

    const newDraft = {
      ...draft,
      id: Date.now().toString(),
      createdAt: new Date()
    }

    await updateDoc(topicRef, {
      drafts: [...currentDrafts, newDraft],
      updatedAt: new Date()
    })

    return newDraft
  } catch (error) {
    console.error('Error agregando borrador:', error)
    throw error
  }
}

export const getTopicDrafts = async (topicId) => {
  try {
    const topicRef = doc(db, 'topics', topicId)
    const topicDoc = await getDoc(topicRef)

    if (!topicDoc.exists()) {
      return []
    }

    const topicData = topicDoc.data()
    return topicData.drafts || []
  } catch (error) {
    console.error('Error obteniendo borradores:', error)
    throw error
  }
}

export const updateTopicApproval = async (topicId, approvalData) => {
  try {
    const topicRef = doc(db, 'topics', topicId)
    await updateDoc(topicRef, {
      ...approvalData,
      updatedAt: new Date()
    })
    return true
  } catch (error) {
    console.error('Error actualizando aprobación del tema:', error)
    throw error
  }
}

export const updateTopicDraftAnnotations = async (topicId, draftId, annotations) => {
  try {
    const topicRef = doc(db, 'topics', topicId)
    const topicDoc = await getDoc(topicRef)

    if (!topicDoc.exists()) {
      throw new Error('Tema no encontrado')
    }

    const topicData = topicDoc.data()
    const drafts = topicData.drafts || []

    const updatedDrafts = drafts.map(draft => {
      if (draft.id === draftId) {
        return {
          ...draft,
          annotations: annotations
        }
      }
      return draft
    })

    await updateDoc(topicRef, {
      drafts: updatedDrafts,
      updatedAt: new Date()
    })

    return true
  } catch (error) {
    console.error('Error actualizando anotaciones del borrador:', error)
    throw error
  }
}

export const updateTopicAdvisor = async (topicId, advisorData) => {
  try {
    const topicRef = doc(db, 'topics', topicId)

    const assignmentTimestamp = getCurrentTimestamp()
    const dueTimestamp = calculateExpirationTimestamp(assignmentTimestamp)

    await updateDoc(topicRef, {
      asesor: advisorData.asesor,
      asesorId: advisorData.asesorId,
      asesorAssignedAt: assignmentTimestamp,
      fechaAsignacion: assignmentTimestamp,
      fechaVencimiento: dueTimestamp,
      updatedAt: new Date()
    })

    return true
  } catch (error) {
    console.error('Error actualizando asesor del tema:', error)
    throw error
  }
}

export const markTopicDraftAsCorrected = async (topicId, draftId, reviewerData) => {
  try {
    const topicRef = doc(db, 'topics', topicId)
    const topicSnap = await getDoc(topicRef)

    if (!topicSnap.exists()) {
      throw new Error('Tema no encontrado')
    }

    const data = topicSnap.data()
    const drafts = data.drafts || []

    const updatedDrafts = drafts.map(draft => {
      if ((draft.id && draft.id === draftId) || (!draft.id && draft.fileUrl === draftId)) {
        return {
          ...draft,
          corrected: true,
          reviewedBy: reviewerData?.userId || null,
          reviewedByRole: reviewerData?.userRole || null,
          reviewedAt: new Date()
        }
      }
      return draft
    })

    await updateDoc(topicRef, {
      drafts: updatedDrafts,
      updatedAt: new Date()
    })

    return true
  } catch (error) {
    console.error('Error marcando borrador como corregido:', error)
    throw error
  }
}

export const updateTopicTutor = async (topicId, tutorData) => {
  try {
    const topicRef = doc(db, 'topics', topicId)

    await updateDoc(topicRef, {
      tutorAsignado: true,
      tutor: tutorData.tutor,
      tutorId: tutorData.tutorId,
      updatedAt: new Date()
    })

    return true
  } catch (error) {
    console.error('Error actualizando tutor del tema:', error)
    throw error
  }
}

export const rejectTopic = async (topicId, reason, rejectedBy = 'Directora') => {
  try {
    const topicRef = doc(db, 'topics', topicId)
    await updateDoc(topicRef, {
      directoraApproved: 'rejected',
      rejectionReason: reason,
      rejectedBy: rejectedBy,
      updatedAt: new Date()
    })
    return true
  } catch (error) {
    console.error('Error rechazando tema:', error)
    throw error
  }
}

export const getRejectedTopics = async (studentId) => {
  try {
    const q = query(
      collection(db, 'topics'),
      where('studentId', '==', studentId),
      where('directoraApproved', '==', 'rejected'),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  } catch (error) {
    console.error('Error obteniendo temas rechazados:', error)
    throw error
  }
}

export const getActiveTopic = async (studentId) => {
  try {
    const q = query(
      collection(db, 'topics'),
      where('studentId', '==', studentId)
    )
    const querySnapshot = await getDocs(q)

    if (querySnapshot.empty) {
      return null
    }

    const topics = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    const activeTopic = topics.find(t => t.directoraApproved !== 'rejected')

    return activeTopic || null
  } catch (error) {
    console.error('Error obteniendo tema activo:', error)
    throw error
  }
}