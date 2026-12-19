import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  startAfter,
  doc,
  getDoc,
  getCountFromServer
} from 'firebase/firestore'
import { db } from '@/firebase/config'

const formatProfilesResponse = async (paginatedDocs, totalCount, pageNumber, pageSize) => {
  const studentIds = Array.from(new Set(
    paginatedDocs.map(doc => doc.data().studentId).filter(Boolean)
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

  const profiles = paginatedDocs.map((docSnap) => {
    const data = docSnap.data()

    const formatDate = (firestoreDate) => {
      if (!firestoreDate) return 'Fecha no disponible';
      let date;
      if (firestoreDate.seconds) {
        date = new Date(firestoreDate.seconds * 1000);
      } else {
        date = new Date(firestoreDate);
      }
      return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
    };

    return {
      id: docSnap.id,
      studentName: studentNamesMap[data.studentId] || data.fullName || data.studentName || 'Sin estudiante',
      profileName: data.topicTitle || data.title || 'Sin título',
      career: data.career || 'Sin carrera',
      modalidad: data.modalidad || 'Sin modalidad',
      createdAt: formatDate(data.createdAt),
      graduationDate: data.graduationDate,
      studentId: data.studentId,
      tutorId: data.tutorId,
      topicId: data.topicId,
      tutorApproved: data.tutorApproved
    }
  })

  const totalPages = Math.ceil(totalCount / pageSize) || 1

  const calculateVisiblePages = (currentPage, totalPages) => {
    const pages = []
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      let start = Math.max(1, currentPage - 2)
      let end = Math.min(totalPages, currentPage + 2)
      if (end - start < 4) {
        if (start === 1) {
          end = Math.min(totalPages, start + 4)
        } else {
          start = Math.max(1, end - 4)
        }
      }
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
    }
    return pages
  }

  const visiblePages = calculateVisiblePages(pageNumber, totalPages)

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
    visiblePages,
    lastVisible: paginatedDocs[paginatedDocs.length - 1] || null
  }
}

export const fetchTutorProfiles = async (tutorId, pageNumber = 1, pageSize = 10, lastVisible = null, tabFilter = 'pendientes') => {
  try {
    const baseConstraints = [
      where('tutorId', '==', tutorId),
      where('status', '==', 'active')
    ]

    if (tabFilter === 'pendientes') {
      const allProfilesQuery = query(
        collection(db, 'profiles'),
        ...baseConstraints,
        orderBy('createdAt', 'desc')
      )

      const allSnapshot = await getDocs(allProfilesQuery)

      const pendingDocs = allSnapshot.docs.filter(doc => {
        const data = doc.data()
        return !data.tutorApproved || data.tutorApproved === 'pending'
      })

      const startIndex = (pageNumber - 1) * pageSize
      const endIndex = startIndex + pageSize
      const paginatedDocs = pendingDocs.slice(startIndex, endIndex)

      return await formatProfilesResponse(paginatedDocs, pendingDocs.length, pageNumber, pageSize)
    } else {
      const totalQuery = query(
        collection(db, 'profiles'),
        ...baseConstraints,
        where('tutorApproved', '==', 'approved')
      )

      let dataQuery = query(
        collection(db, 'profiles'),
        ...baseConstraints,
        where('tutorApproved', '==', 'approved'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      )

      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, 'profiles'),
          ...baseConstraints,
          where('tutorApproved', '==', 'approved'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize)
        )
      }

      const totalSnapshot = await getCountFromServer(totalQuery)
      const totalCount = totalSnapshot.data().count

      const snapshot = await getDocs(dataQuery)
      const paginatedDocs = snapshot.docs

      return await formatProfilesResponse(paginatedDocs, totalCount, pageNumber, pageSize)
    }
  } catch (error) {
    console.error('Error fetching tutor profiles:', error)
    throw error
  }
}
