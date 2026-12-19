import {
  doc,
  updateDoc,
  arrayUnion,
  getDoc,
  collection,
  addDoc,
  getDocs,
  query,
  where
} from 'firebase/firestore'
import { db } from '@/firebase/config'

export const addProjectDraft = async ({ projectId, draft }) => {
  const projectRef = doc(db, 'projects', projectId)
  await updateDoc(projectRef, {
    drafts: arrayUnion(draft),
    updatedAt: new Date(),
  })
}

export const getProjectDrafts = async (projectId) => {
  const projectRef = doc(db, 'projects', projectId)
  const projectSnap = await getDoc(projectRef)
  if (!projectSnap.exists()) return []
  const data = projectSnap.data()
  const drafts = data.drafts || []
  return drafts.sort((a, b) => (b.createdAt?.toMillis?.() || b.createdAt) - (a.createdAt?.toMillis?.() || a.createdAt))
}

export const getProjectByStudentId = async (studentId) => {
  const q = query(collection(db, 'projects'), where('studentId', '==', studentId))
  const querySnapshot = await getDocs(q)
  if (querySnapshot.empty) return null
  const docSnap = querySnapshot.docs[0]
  return { id: docSnap.id, ...docSnap.data() }
}

export const getProjectById = async (projectId) => {
  const projectRef = doc(db, 'projects', projectId)
  const projectSnap = await getDoc(projectRef)
  if (!projectSnap.exists()) return null
  const data = projectSnap.data()
  return { id: projectSnap.id, ...data }
}

export const createProject = async (projectData) => {
  const docRef = await addDoc(collection(db, 'projects'), {
    title: projectData.projectName,
    description: projectData.projectDescription,
    studentId: projectData.studentId,
    tutorId: projectData.tutorId,
    status: 'pendiente',
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  return { id: docRef.id, ...projectData }
}

export const markDraftAsCorrected = async (projectId, draftId) => {
  const projectRef = doc(db, 'projects', projectId)
  const projectSnap = await getDoc(projectRef)
  if (!projectSnap.exists()) throw new Error('Proyecto no encontrado')
  const data = projectSnap.data()
  const drafts = data.drafts || []
  const updatedDrafts = drafts.map(d => {
    if ((d.id && d.id === draftId) || (!d.id && d.fileUrl === draftId)) {
      return { ...d, corrected: true }
    }
    return d
  })
  await updateDoc(projectRef, { drafts: updatedDrafts })
}
