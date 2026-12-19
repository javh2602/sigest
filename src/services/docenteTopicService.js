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
  updateDoc,
  getCountFromServer
} from 'firebase/firestore'
import { db } from '@/firebase/config'

export const fetchDocenteTopics = async (asesorId, pageNumber = 1, pageSize = 10, lastVisible = null, tabFilter = 'pendientes') => {
  try {
    let totalQuery
    let dataQuery

    const baseConstraints = [
      where('asesorId', '==', asesorId)
    ]

    if (tabFilter === 'pendientes') {
      totalQuery = query(
        collection(db, 'topics'),
        ...baseConstraints,
        where('asesorApproved', '==', 'pending')
      )

      dataQuery = query(
        collection(db, 'topics'),
        ...baseConstraints,
        where('asesorApproved', '==', 'pending'),
        orderBy('createdAt', 'desc'),
        limit(pageSize * 2)
      )

      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, 'topics'),
          ...baseConstraints,
          where('asesorApproved', '==', 'pending'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize * 2)
        )
      }
    } else if (tabFilter === 'rechazados') {
      totalQuery = query(
        collection(db, 'topics'),
        ...baseConstraints,
        where('directoraApproved', '==', 'rejected')
      )

      dataQuery = query(
        collection(db, 'topics'),
        ...baseConstraints,
        where('directoraApproved', '==', 'rejected'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      )

      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, 'topics'),
          ...baseConstraints,
          where('directoraApproved', '==', 'rejected'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize)
        )
      }
    } else {
      totalQuery = query(
        collection(db, 'topics'),
        ...baseConstraints,
        where('asesorApproved', '==', 'approved'),
        where('directoraApproved', '!=', 'rejected')
      )

      dataQuery = query(
        collection(db, 'topics'),
        ...baseConstraints,
        where('asesorApproved', '==', 'approved'),
        where('directoraApproved', '!=', 'rejected'),
        orderBy('directoraApproved'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      )

      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, 'topics'),
          ...baseConstraints,
          where('asesorApproved', '==', 'approved'),
          where('directoraApproved', '!=', 'rejected'),
          orderBy('directoraApproved'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize)
        )
      }
    }

    const totalSnapshot = await getCountFromServer(totalQuery)
    let totalCount = totalSnapshot.data().count

    const snapshot = await getDocs(dataQuery)
    let paginatedDocs = snapshot.docs

    if (tabFilter === 'pendientes') {
      paginatedDocs = snapshot.docs.filter(doc => {
        const data = doc.data()
        return data.directoraApproved !== 'rejected'
      }).slice(0, pageSize)

      const allPendingSnapshot = await getDocs(query(
        collection(db, 'topics'),
        where('asesorId', '==', asesorId),
        where('asesorApproved', '==', 'pending')
      ))
      totalCount = allPendingSnapshot.docs.filter(doc => {
        const data = doc.data()
        return data.directoraApproved !== 'rejected'
      }).length
    }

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

    const topics = paginatedDocs.map((docSnap) => {
      const data = docSnap.data()
      return {
        id: docSnap.id,
        fullName: studentNamesMap[data.studentId] || data.fullName || 'Sin estudiante',
        topicTitle: data.topicTitle || 'Sin título',
        career: data.career || 'Sin carrera',
        modalidad: data.modalidad || 'Sin modalidad',
        asesor: data.asesor || 'No asignado',
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : '',
        graduationDate: data.graduationDate,
        especialidad: data.especialidad,
        asesorApproved: data.asesorApproved,
        directoraApproved: data.directoraApproved,
        drafts: data.drafts,
        studentId: data.studentId,
        asesorId: data.asesorId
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
      topics,
      pagination: {
        currentPage: pageNumber,
        pageSize,
        totalTopics: totalCount,
        totalPages,
        hasMore: pageNumber < totalPages,
        hasPrevious: pageNumber > 1,
      },
      visiblePages,
      lastVisible: paginatedDocs[paginatedDocs.length - 1] || null
    }
  } catch (error) {
    console.error('Error fetching docente topics:', error)
    throw error
  }
}

export const aprobarTema = async (temaId) => {
  try {
    const temaRef = doc(db, 'topics', temaId)
    await updateDoc(temaRef, {
      asesorApproved: 'approved',
      updatedAt: new Date()
    })
    return true
  } catch (error) {
    console.error('Error al aprobar tema:', error)
    throw error
  }
}

export const rechazarTema = async (temaId, motivo = '') => {
  try {
    const temaRef = doc(db, 'topics', temaId)
    await updateDoc(temaRef, {
      asesorApproved: 'rejected',
      motivoRechazo: motivo,
      updatedAt: new Date()
    })
    return true
  } catch (error) {
    console.error('Error al rechazar tema:', error)
    throw error
  }
}
