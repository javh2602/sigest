import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  addDoc,
  serverTimestamp,
  Timestamp,
  orderBy,
  limit,
  startAfter,
  getCountFromServer
} from 'firebase/firestore'
import { db } from '@/firebase/config'

export const getStudentBorradorProfile = async (studentId) => {
  try {
    const ref = collection(db, 'draftProfiles')
    const q = query(
      ref,
      where('studentId', '==', studentId),
      where('status', '==', 'active')
    )
    const snapshot = await getDocs(q)
    if (snapshot.empty) return null
    const docSnap = snapshot.docs[0]
    return { id: docSnap.id, ...docSnap.data() }
  } catch (error) {
    console.error('Error obteniendo borrador-tutor del estudiante:', error)
    throw error
  }
}

export const getBorradorProfileById = async (id) => {
  try {
    const docRef = doc(db, 'draftProfiles', id)
    const docSnap = await getDoc(docRef)
    if (!docSnap.exists()) return null
    return { id: docSnap.id, ...docSnap.data() }
  } catch (error) {
    console.error('Error obteniendo borrador-tutor por ID:', error)
    throw error
  }
}

export const createBorradorProfile = async (tribunalData) => {
  try {
    const now = Timestamp.now()
    const startDate = now.toDate()
    const dueDate = new Date(startDate)
    dueDate.setMonth(dueDate.getMonth() + 3)
    if (dueDate.getDate() !== startDate.getDate()) {
      dueDate.setDate(0)
    }
    dueDate.setHours(23, 59, 59, 999)

    const data = {
      studentId: tribunalData.studentId,
      topicTitle: tribunalData.topicTitle,
      fullName: tribunalData.fullName,
      career: tribunalData.career,
      modalidad: tribunalData.modalidad,
      tutorId: tribunalData.tutorId || null,
      tutor: tribunalData.tutor || null,
      tribunal1: tribunalData.tribunal1 || null,
      tribunal2: tribunalData.tribunal2 || null,
      profileTribunalId: tribunalData.id,
      status: 'active',
      borradorTutorApproved: 'pending',
      assignmentDate: now,
      dueDate: Timestamp.fromDate(dueDate),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }
    const ref = collection(db, 'draftProfiles')
    const docRef = await addDoc(ref, data)
    return { id: docRef.id, ...data }
  } catch (error) {
    console.error('Error creando borrador-tutor:', error)
    throw error
  }
}

export const updateBorradorProfile = async (id, updateData) => {
  try {
    const docRef = doc(db, 'draftProfiles', id)
    await updateDoc(docRef, {
      ...updateData,
      updatedAt: serverTimestamp()
    })
    return { id, ...updateData }
  } catch (error) {
    console.error('Error actualizando borrador-tutor:', error)
    throw error
  }
}

export const markBorradorDraftAsCorrected = async (borradorProfileId, draftId, reviewerRole) => {
  try {
    const draftRef = doc(db, 'draftTutorSubmissions', draftId)
    await updateDoc(draftRef, {
      corrected: true,
      correctedAt: new Date(),
      reviewedByRole: reviewerRole
    })
  } catch (error) {
    console.error('Error marcando draft como revisado:', error)
    throw error
  }
}

const formatBorradorProfilesResponse = async (paginatedDocs, totalCount, pageNumber, pageSize) => {
  const studentIds = Array.from(new Set(
    paginatedDocs.map(d => d.data().studentId).filter(Boolean)
  ))

  const studentNamesMap = {}
  for (const studentId of studentIds) {
    try {
      const studentDoc = await getDoc(doc(db, 'users', studentId))
      if (studentDoc.exists()) {
        const studentData = studentDoc.data()
        studentNamesMap[studentId] = studentData.fullName || studentData.name || 'Sin nombre'
      } else {
        studentNamesMap[studentId] = 'Sin estudiante'
      }
    } catch (e) {
      studentNamesMap[studentId] = 'Sin estudiante'
    }
  }

  const formatDate = (firestoreDate) => {
    if (!firestoreDate) return 'Fecha no disponible'
    let date
    if (firestoreDate.seconds) {
      date = new Date(firestoreDate.seconds * 1000)
    } else {
      date = new Date(firestoreDate)
    }
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })
  }

  const profiles = paginatedDocs.map((docSnap) => {
    const data = docSnap.data()
    return {
      id: docSnap.id,
      studentName: studentNamesMap[data.studentId] || data.fullName || 'Sin estudiante',
      profileName: data.topicTitle || 'Sin título',
      career: data.career || 'Sin carrera',
      modalidad: data.modalidad || 'Sin modalidad',
      createdAt: formatDate(data.createdAt),
      createdAtRaw: data.createdAt || null,
      studentId: data.studentId,
      tutorId: data.tutorId,
      borradorTutorApproved: data.borradorTutorApproved
    }
  })

  const totalPages = Math.ceil(totalCount / pageSize) || 1

  const calculateVisiblePages = (currentPage, totalPages) => {
    const pages = []
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      let start = Math.max(1, currentPage - 2)
      let end = Math.min(totalPages, currentPage + 2)
      if (end - start < 4) {
        if (start === 1) end = Math.min(totalPages, start + 4)
        else start = Math.max(1, end - 4)
      }
      for (let i = start; i <= end; i++) pages.push(i)
    }
    return pages
  }

  return {
    profiles,
    pagination: {
      currentPage: pageNumber,
      pageSize,
      totalProfiles: totalCount,
      totalPages,
      hasMore: pageNumber < totalPages,
      hasPrevious: pageNumber > 1,
    },
    visiblePages: calculateVisiblePages(pageNumber, totalPages),
    lastVisible: paginatedDocs[paginatedDocs.length - 1] || null
  }
}

export const fetchTutorBorradorProfiles = async (tutorId, pageNumber = 1, pageSize = 10, lastVisible = null, tabFilter = 'pendientes') => {
  try {
    const baseConstraints = [
      where('tutorId', '==', tutorId),
      where('status', '==', 'active')
    ]

    if (tabFilter === 'pendientes') {
      const allQuery = query(
        collection(db, 'draftProfiles'),
        ...baseConstraints,
        orderBy('createdAt', 'desc')
      )
      const allSnapshot = await getDocs(allQuery)
      const pendingDocs = allSnapshot.docs.filter(d => {
        const data = d.data()
        return !data.borradorTutorApproved || data.borradorTutorApproved === 'pending'
      })
      const startIndex = (pageNumber - 1) * pageSize
      const paginatedDocs = pendingDocs.slice(startIndex, startIndex + pageSize)
      return await formatBorradorProfilesResponse(paginatedDocs, pendingDocs.length, pageNumber, pageSize)
    } else {
      const totalQuery = query(
        collection(db, 'draftProfiles'),
        ...baseConstraints,
        where('borradorTutorApproved', '==', 'approved')
      )
      let dataQuery = query(
        collection(db, 'draftProfiles'),
        ...baseConstraints,
        where('borradorTutorApproved', '==', 'approved'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      )
      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, 'draftProfiles'),
          ...baseConstraints,
          where('borradorTutorApproved', '==', 'approved'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize)
        )
      }
      const totalSnapshot = await getCountFromServer(totalQuery)
      const totalCount = totalSnapshot.data().count
      const snapshot = await getDocs(dataQuery)
      return await formatBorradorProfilesResponse(snapshot.docs, totalCount, pageNumber, pageSize)
    }
  } catch (error) {
    console.error('Error fetching tutor borrador profiles:', error)
    throw error
  }
}
