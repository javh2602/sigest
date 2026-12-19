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

export const getStudentDefensaPublicaProfile = async (studentId) => {
  try {
    const ref = collection(db, 'publicDefenseProfiles')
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
    console.error('Error obteniendo defensa-publica-tutor del estudiante:', error)
    throw error
  }
}

export const getDefensaPublicaProfileById = async (id) => {
  try {
    const docRef = doc(db, 'publicDefenseProfiles', id)
    const docSnap = await getDoc(docRef)
    if (!docSnap.exists()) return null
    return { id: docSnap.id, ...docSnap.data() }
  } catch (error) {
    console.error('Error obteniendo defensa-publica-tutor por ID:', error)
    throw error
  }
}

export const createDefensaPublicaProfile = async (sourceData) => {
  try {
    const now = Timestamp.now();
    const startDate = now.toDate();
    const dueDate = new Date(startDate);
    dueDate.setDate(dueDate.getDate() + 14);
    dueDate.setHours(23, 59, 59, 999);
    const data = {
      studentId: sourceData.studentId,
      topicTitle: sourceData.topicTitle,
      fullName: sourceData.fullName,
      career: sourceData.career,
      modalidad: sourceData.modalidad,
      tutorId: sourceData.tutorId || null,
      tutor: sourceData.tutor || null,
      tribunal1: sourceData.tribunal1 || null,
      tribunal2: sourceData.tribunal2 || null,
      status: 'active',
      defensaTutorApproved: 'pending',
      assignmentDate: now,
      dueDate: Timestamp.fromDate(dueDate),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }
    const ref = collection(db, 'publicDefenseProfiles')
    const docRef = await addDoc(ref, data)
    return { id: docRef.id, ...data }
  } catch (error) {
    console.error('Error creando defensa-publica-tutor:', error)
    throw error
  }
}

export const updateDefensaPublicaProfile = async (id, updateData) => {
  try {
    const docRef = doc(db, 'publicDefenseProfiles', id)
    await updateDoc(docRef, {
      ...updateData,
      updatedAt: serverTimestamp()
    })
    return { id, ...updateData }
  } catch (error) {
    console.error('Error actualizando defensa-publica-tutor:', error)
    throw error
  }
}

export const markDefensaPublicaDraftAsCorrected = async (defensaPublicaProfileId, draftId, reviewerRole) => {
  try {
    const draftRef = doc(db, 'publicDefenseTutorSubmissions', draftId)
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

const formatDefensaPublicaProfilesResponse = async (paginatedDocs, totalCount, pageNumber, pageSize) => {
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
      defensaTutorApproved: data.defensaTutorApproved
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

export const fetchTutorDefensaPublicaProfiles = async (tutorId, pageNumber = 1, pageSize = 10, lastVisible = null, tabFilter = 'pendientes') => {
  try {
    const baseConstraints = [
      where('tutorId', '==', tutorId),
      where('status', '==', 'active')
    ]

    if (tabFilter === 'pendientes') {
      const allQuery = query(
        collection(db, 'publicDefenseProfiles'),
        ...baseConstraints,
        orderBy('createdAt', 'desc')
      )
      const allSnapshot = await getDocs(allQuery)
      const pendingDocs = allSnapshot.docs.filter(d => {
        const data = d.data()
        return !data.defensaTutorApproved || data.defensaTutorApproved === 'pending'
      })
      const startIndex = (pageNumber - 1) * pageSize
      const paginatedDocs = pendingDocs.slice(startIndex, startIndex + pageSize)
      return await formatDefensaPublicaProfilesResponse(paginatedDocs, pendingDocs.length, pageNumber, pageSize)
    } else {
      const totalQuery = query(
        collection(db, 'publicDefenseProfiles'),
        ...baseConstraints,
        where('defensaTutorApproved', '==', 'approved')
      )
      let dataQuery = query(
        collection(db, 'publicDefenseProfiles'),
        ...baseConstraints,
        where('defensaTutorApproved', '==', 'approved'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      )
      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, 'publicDefenseProfiles'),
          ...baseConstraints,
          where('defensaTutorApproved', '==', 'approved'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize)
        )
      }
      const totalSnapshot = await getCountFromServer(totalQuery)
      const totalCount = totalSnapshot.data().count
      const snapshot = await getDocs(dataQuery)
      return await formatDefensaPublicaProfilesResponse(snapshot.docs, totalCount, pageNumber, pageSize)
    }
  } catch (error) {
    console.error('Error fetching tutor defensa publica profiles:', error)
    throw error
  }
}
