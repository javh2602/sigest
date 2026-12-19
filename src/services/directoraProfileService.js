import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  startAfter,
  getCountFromServer
} from 'firebase/firestore'
import { db } from '@/firebase/config'

const formatProfilesResponse = async (paginatedDocs, totalCount, pageNumber, pageSize, tribunalsMap = {}) => {
  const profiles = paginatedDocs.map((docSnap) => {
    const data = docSnap.data()
    const tribunal = tribunalsMap[docSnap.id] || {}
    return {
      id: docSnap.id,
      fullName: data.fullName || data.studentName || 'Sin estudiante',
      topicTitle: data.topicTitle || data.title || 'Sin título',
      career: data.career || 'Sin carrera',
      modalidad: data.modalidad || 'Sin modalidad',
      tutor: data.tutor || data.tutorName || 'No asignado',
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : '',
      approvedByTutorAt: data.approvedByTutorAt?.toDate ? data.approvedByTutorAt.toDate().toLocaleDateString() : null,
      graduationDate: data.graduationDate,
      studentId: data.studentId,
      tutorId: data.tutorId,
      topicId: data.topicId,
      tutorApproved: data.tutorApproved,
      tribunal1: tribunal.tribunal1 || null,
      tribunal2: tribunal.tribunal2 || null,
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

export const fetchProfilesSinTribunal = async (pageNumber = 1, pageSize = 10, lastVisible = null) => {
  try {
    const allProfilesQuery = query(
      collection(db, 'profiles'),
      where('status', '==', 'active'),
      where('tutorApproved', '==', 'approved'),
      orderBy('createdAt', 'desc')
    )

    const allSnapshot = await getDocs(allProfilesQuery)

    const tribunalsQuery = query(
      collection(db, 'profileTribunals'),
      where('status', '==', 'active')
    )
    const tribunalsSnapshot = await getDocs(tribunalsQuery)
    const tribunalsProfileIds = new Set()
    tribunalsSnapshot.forEach(doc => {
      tribunalsProfileIds.add(doc.data().profileId)
    })

    const sinTribunalDocs = allSnapshot.docs.filter(doc => !tribunalsProfileIds.has(doc.id))

    const startIndex = (pageNumber - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedDocs = sinTribunalDocs.slice(startIndex, endIndex)

    return await formatProfilesResponse(paginatedDocs, sinTribunalDocs.length, pageNumber, pageSize)
  } catch (error) {
    console.error('Error fetching profiles without tribunals:', error)
    throw error
  }
}

export const fetchDirectoraProfiles = async (pageNumber = 1, pageSize = 10, lastVisible = null, tabFilter = 'sin_tribunal') => {
  try {
    const allProfilesQuery = query(
      collection(db, 'profiles'),
      where('status', '==', 'active'),
      where('tutorApproved', '==', 'approved'),
      orderBy('createdAt', 'desc')
    )

    const allSnapshot = await getDocs(allProfilesQuery)

    const tribunalsQuery = query(
      collection(db, 'profileTribunals'),
      where('status', '==', 'active')
    )
    const tribunalsSnapshot = await getDocs(tribunalsQuery)
    const tribunalsMap = {}
    tribunalsSnapshot.forEach(doc => {
      const data = doc.data()
      if (data.profileId) {
        tribunalsMap[data.profileId] = {
          tribunal1: data.tribunal1,
          tribunal2: data.tribunal2,
        }
      }
    })

    let filteredDocs
    if (tabFilter === 'sin_tribunal') {
      filteredDocs = allSnapshot.docs.filter(doc => !tribunalsMap[doc.id])
    } else {
      filteredDocs = allSnapshot.docs.filter(doc => tribunalsMap[doc.id])
    }

    const startIndex = (pageNumber - 1) * pageSize
    const endIndex = startIndex + pageSize
    const paginatedDocs = filteredDocs.slice(startIndex, endIndex)

    return await formatProfilesResponse(paginatedDocs, filteredDocs.length, pageNumber, pageSize, tribunalsMap)
  } catch (error) {
    console.error('Error fetching directora profiles:', error)
    throw error
  }
}
