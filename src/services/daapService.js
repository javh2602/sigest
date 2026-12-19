import { collection, getDocs, query, where, doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/firebase/config'
import { getUserById } from '@/services/userService'

const PHASE_SOURCES = {
  perfil: ['profileTribunals'],
  borrador: ['draftProfiles', 'profileTribunals'],
  defensa_publica: ['publicDefenses', 'publicDefenseProfiles', 'profileTribunals']
}

const getPhaseDataByStudent = async (type, studentId) => {
  const sources = PHASE_SOURCES[type] || ['profileTribunals']

  for (const source of sources) {
    const q = query(
      collection(db, source),
      where('studentId', '==', studentId)
    )
    const snap = await getDocs(q)
    if (!snap.empty) {
      return { id: snap.docs[0].id, ...snap.docs[0].data() }
    }
  }

  return null
}

const hasUploadedWord = (docData) => {
  return !!(
    (docData?.fileUrl && docData?.fileName) ||
    (docData?.uploads && docData.uploads.length > 0)
  )
}

const isApproved = (docData) => docData?.status === 'approved'

const isPendingWithUpload = (docData) => {
  return hasUploadedWord(docData) && !isApproved(docData)
}

export const fetchDaapDocumentsByType = async (type, tab = 'pendientes') => {
  const q = query(
    collection(db, 'formatDocuments'),
    where('type', '==', type)
  )
  const snap = await getDocs(q)

  const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }))

  const filtered = docs.filter((item) => {
    if (tab === 'aprobados') {
      return hasUploadedWord(item) && isApproved(item)
    }

    return isPendingWithUpload(item)
  })

  const enriched = await Promise.all(
    filtered.map(async (item) => {
      const [student, phaseData] = await Promise.all([
        getUserById(item.studentId),
        getPhaseDataByStudent(type, item.studentId)
      ])

      return {
        ...item,
        studentName: student?.fullName || 'Desconocido',
        topicTitle: phaseData?.topicTitle || 'Sin título',
        career: phaseData?.career || 'No especificada',
        modalidad: phaseData?.modalidad || 'No especificada',
        tutor: phaseData?.tutor || 'No asignado',
        tribunal1: phaseData?.tribunal1 || 'No asignado',
        tribunal2: phaseData?.tribunal2 || 'No asignado',
      }
    })
  )

  enriched.sort((a, b) => {
    const aTime = a.updatedAt?.seconds ? a.updatedAt.seconds * 1000 : new Date(a.updatedAt || 0).getTime()
    const bTime = b.updatedAt?.seconds ? b.updatedAt.seconds * 1000 : new Date(b.updatedAt || 0).getTime()
    return bTime - aTime
  })

  return enriched
}

export const getDaapDocumentById = async (id) => {
  const docRef = doc(db, 'formatDocuments', id)
  const snap = await getDoc(docRef)
  if (!snap.exists()) return null

  const record = { id: snap.id, ...snap.data() }
  const [student, phaseData] = await Promise.all([
    getUserById(record.studentId),
    getPhaseDataByStudent(record.type, record.studentId)
  ])

  return {
    ...record,
    studentName: student?.fullName || 'Desconocido',
    studentEmail: student?.email || '',
    topicTitle: phaseData?.topicTitle || 'Sin título',
    career: phaseData?.career || 'No especificada',
    modalidad: phaseData?.modalidad || 'No especificada',
    tutor: phaseData?.tutor || 'No asignado',
    tribunal1: phaseData?.tribunal1 || 'No asignado',
    tribunal2: phaseData?.tribunal2 || 'No asignado',
  }
}

export const addDaapObservation = async (id, observation) => {
  const current = await getDaapDocumentById(id)
  if (!current) throw new Error('No se encontró el documento DAAP')

  const nextObservations = [
    ...(current.observations || []),
    observation
  ]

  await updateDoc(doc(db, 'formatDocuments', id), {
    observations: nextObservations,
    updatedAt: new Date(),
  })
}

export const approveDaapDocument = async (id, payload) => {
  const currentDoc = await getDaapDocumentById(id)
  if (!currentDoc?.uploads || currentDoc?.uploads?.length === 0) {
    throw new Error('Debe existir al menos un documento subido antes de aprobar')
  }

  await updateDoc(doc(db, 'formatDocuments', id), {
    status: 'approved',
    approvalLetterUrl: payload.approvalLetterUrl,
    approvalLetterName: payload.approvalLetterName,
    approvedAt: new Date(),
    approvedById: payload.approvedById,
    approvedByName: payload.approvedByName,
    updatedAt: new Date(),
  })
}
