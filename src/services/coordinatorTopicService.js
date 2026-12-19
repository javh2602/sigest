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

export const fetchCoordinatorTopics = async (pageNumber = 1, pageSize = 10, lastVisible = null, tabFilter = 'withoutAdvisor') => {
  try {
    let totalQuery
    let dataQuery

    if (tabFilter === 'withAdvisor') {
      totalQuery = query(
        collection(db, 'topics'),
        where('asesor', '!=', null)
      )

      dataQuery = query(
        collection(db, 'topics'),
        where('asesor', '!=', null),
        orderBy('asesor'),
        orderBy('createdAt', 'desc'),
        limit(pageSize * 2)
      )

      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, 'topics'),
          where('asesor', '!=', null),
          orderBy('asesor'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize * 2)
        )
      }
    } else if (tabFilter === 'rejected') {
      totalQuery = query(
        collection(db, 'topics'),
        where('directoraApproved', '==', 'rejected')
      )

      dataQuery = query(
        collection(db, 'topics'),
        where('directoraApproved', '==', 'rejected'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      )

      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, 'topics'),
          where('directoraApproved', '==', 'rejected'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize)
        )
      }
    } else {
      totalQuery = query(collection(db, 'topics'))

      dataQuery = query(
        collection(db, 'topics'),
        orderBy('createdAt', 'desc'),
        limit(pageSize * 3)
      )

      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, 'topics'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize * 3)
        )
      }
    }

    const totalSnapshot = await getCountFromServer(totalQuery)
    let totalCount = totalSnapshot.data().count

    if (tabFilter === 'withoutAdvisor') {
      const allDocsSnapshot = await getDocs(query(collection(db, 'topics')))
      totalCount = allDocsSnapshot.docs.filter(doc => {
        const data = doc.data()
        return (!data.asesor || data.asesor.trim() === '') && data.directoraApproved !== 'rejected'
      }).length
    }

    const snapshot = await getDocs(dataQuery)

    let filteredDocs = snapshot.docs
    if (tabFilter === 'withoutAdvisor') {
      filteredDocs = snapshot.docs.filter(doc => {
        const data = doc.data()
        return (!data.asesor || data.asesor.trim() === '') && data.directoraApproved !== 'rejected'
      })

      if (filteredDocs.length < pageSize && snapshot.docs.length === pageSize * 3) {
        const moreQuery = query(
          collection(db, 'topics'),
          orderBy('createdAt', 'desc'),
          startAfter(snapshot.docs[snapshot.docs.length - 1]),
          limit(pageSize * 2)
        )
        const moreSnapshot = await getDocs(moreQuery)
        const moreFiltered = moreSnapshot.docs.filter(doc => {
          const data = doc.data()
          return !data.asesor || data.asesor.trim() === ''
        })
        filteredDocs = [...filteredDocs, ...moreFiltered]
      }
    } else if (tabFilter === 'withAdvisor') {
      filteredDocs = snapshot.docs.filter(doc => {
        const data = doc.data()
        return data.directoraApproved !== 'rejected'
      })
    }

    const paginatedDocs = filteredDocs.slice(0, pageSize)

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
        drafts: data.drafts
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
      visiblePages: calculateVisiblePages(pageNumber, totalPages),
      lastVisible: paginatedDocs[paginatedDocs.length - 1] || null
    }

  } catch (error) {
    console.error('Error fetching coordinator topics:', error)
    return {
      topics: [],
      pagination: {
        currentPage: 1,
        pageSize,
        totalTopics: 0,
        totalPages: 1,
        hasMore: false,
        hasPrevious: false,
      },
      visiblePages: [1],
      lastVisible: null
    }
  }
}