import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  startAfter,
  doc,
  getDoc
} from 'firebase/firestore'
import { db } from '@/firebase/config'

export const fetchTutorProjects = async (tutorId, pageNumber = 1, pageSize = 10, lastVisible = null) => {
  if (!tutorId) {
    return {
      projects: [],
      pagination: {
        currentPage: 1,
        pageSize,
        totalProjects: 0,
        totalPages: 1,
        hasMore: false,
        hasPrevious: false,
      },
      visiblePages: [1],
      lastVisible: null
    }
  }

  const allQuery = query(collection(db, 'projects'), where('tutorId', '==', tutorId))
  const allSnapshot = await getDocs(allQuery)
  const totalProjects = allSnapshot.size
  const totalPages = Math.ceil(totalProjects / pageSize) || 1

  let q
  let snapshot

  try {
    q = query(
      collection(db, 'projects'),
      where('tutorId', '==', tutorId),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    )

    if (pageNumber > 1 && lastVisible) {
      q = query(
        collection(db, 'projects'),
        where('tutorId', '==', tutorId),
        orderBy('createdAt', 'desc'),
        startAfter(lastVisible),
        limit(pageSize)
      )
    }

    snapshot = await getDocs(q)
  } catch (err) {
    console.warn('Fallo consulta con orderBy(createdAt):', err)
    q = query(
      collection(db, 'projects'),
      where('tutorId', '==', tutorId),
      limit(pageSize)
    )
    snapshot = await getDocs(q)
  }

  const studentIds = Array.from(new Set(
    snapshot.docs.map(doc => doc.data().studentId).filter(Boolean)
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

  const projects = snapshot.docs.map((docSnap) => {
    const data = docSnap.data()
    return {
      id: docSnap.id,
      projectName: data.title || 'Sin nombre',
      studentName: studentNamesMap[data.studentId] || 'Sin estudiante',
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : '',
    }
  })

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

  return {
    projects,
    pagination: {
      currentPage: pageNumber,
      pageSize,
      totalProjects,
      totalPages,
      hasMore: pageNumber < totalPages,
      hasPrevious: pageNumber > 1,
    },
    visiblePages: calculateVisiblePages(pageNumber, totalPages),
    lastVisible: snapshot.docs[snapshot.docs.length - 1] || null
  }
}
