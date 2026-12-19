import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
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

const COLLECTION_NAME = 'profileTribunals'

const formatTribunalsResponse = async (
  paginatedDocs,
  totalCount,
  pageNumber,
  pageSize
) => {
  const tribunals = paginatedDocs.map(docSnap => {
    const data = docSnap.data()
    return {
      id: docSnap.id,
      profileId: data.profileId,
      fullName: data.fullName || 'Sin estudiante',
      topicTitle: data.topicTitle || 'Sin título',
      career: data.career || 'Sin carrera',
      modalidad: data.modalidad || 'Sin modalidad',
      tribunal1: data.tribunal1 || 'Sin asignar',
      tribunal2: data.tribunal2 || 'Sin asignar',
      tribunal1Approved: data.tribunal1Approved || 'pending',
      tribunal2Approved: data.tribunal2Approved || 'pending',
      generalStatus: data.generalStatus || 'pending',
      createdAt: data.createdAt?.toDate
        ? data.createdAt.toDate().toLocaleDateString()
        : '',
      tribunalsAssignedAt: data.tribunalsAssignedAt?.toDate
        ? data.tribunalsAssignedAt.toDate().toLocaleDateString()
        : '',
      generalApprovedAt: data.generalApprovedAt?.toDate
        ? data.generalApprovedAt.toDate().toLocaleDateString()
        : null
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
    tribunals,
    pagination: {
      currentPage: pageNumber,
      pageSize,
      totalTribunals: totalCount,
      totalPages,
      hasMore: pageNumber < totalPages,
      hasPrevious: pageNumber > 1
    },
    visiblePages,
    lastVisible: paginatedDocs[paginatedDocs.length - 1] || null
  }
}

const fetchDirectoraTribunals = async (
  pageNumber = 1,
  pageSize = 10,
  lastVisible = null,
  tabFilter = 'pendientes'
) => {
  try {
    const baseConstraints = [where('status', '==', 'active')]

    if (tabFilter === 'pendientes') {
      const totalQuery = query(
        collection(db, COLLECTION_NAME),
        ...baseConstraints,
        where('generalStatus', '==', 'pending')
      )

      let dataQuery = query(
        collection(db, COLLECTION_NAME),
        ...baseConstraints,
        where('generalStatus', '==', 'pending'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      )

      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, COLLECTION_NAME),
          ...baseConstraints,
          where('generalStatus', '==', 'pending'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize)
        )
      }

      const totalSnapshot = await getCountFromServer(totalQuery)
      const totalCount = totalSnapshot.data().count

      const snapshot = await getDocs(dataQuery)
      const paginatedDocs = snapshot.docs

      return await formatTribunalsResponse(
        paginatedDocs,
        totalCount,
        pageNumber,
        pageSize
      )
    } else {
      const totalQuery = query(
        collection(db, COLLECTION_NAME),
        ...baseConstraints,
        where('generalStatus', '==', 'approved')
      )

      let dataQuery = query(
        collection(db, COLLECTION_NAME),
        ...baseConstraints,
        where('generalStatus', '==', 'approved'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      )

      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, COLLECTION_NAME),
          ...baseConstraints,
          where('generalStatus', '==', 'approved'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize)
        )
      }

      const totalSnapshot = await getCountFromServer(totalQuery)
      const totalCount = totalSnapshot.data().count

      const snapshot = await getDocs(dataQuery)
      const paginatedDocs = snapshot.docs

      return await formatTribunalsResponse(
        paginatedDocs,
        totalCount,
        pageNumber,
        pageSize
      )
    }
  } catch (error) {
    console.error('Error fetching directora tribunals:', error)
    throw error
  }
}

export const useDirectoraTribunals = () => {
  const activeTab = ref('pendientes')
  const searchQuery = ref('')
  const currentPage = ref(1)
  const pageSize = ref(10)
  const lastVisible = ref(null)

  const {
    data: tribunalsData,
    isLoading,
    refetch
  } = useQuery({
    queryKey: [
      'directoraTribunals',
      activeTab,
      currentPage,
      pageSize,
      lastVisible
    ],
    queryFn: () =>
      fetchDirectoraTribunals(
        currentPage.value,
        pageSize.value,
        lastVisible.value,
        activeTab.value
      ),
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false
  })

  const tribunals = computed(() => tribunalsData.value?.tribunals || [])
  const pagination = computed(
    () =>
      tribunalsData.value?.pagination || {
        currentPage: 1,
        pageSize: 10,
        totalTribunals: 0,
        totalPages: 1,
        hasMore: false,
        hasPrevious: false
      }
  )
  const visiblePages = computed(() => tribunalsData.value?.visiblePages || [])

  const filteredTribunals = computed(() => {
    if (!searchQuery.value.trim()) return tribunals.value

    const query = searchQuery.value.toLowerCase()
    return tribunals.value.filter(tribunal => {
      const fullName = (tribunal.fullName || '').toLowerCase()
      const topicTitle = (tribunal.topicTitle || '').toLowerCase()
      return fullName.includes(query) || topicTitle.includes(query)
    })
  })

  const tribunalesPendientes = computed(() => {
    return tribunals.value.filter(t => t.generalStatus === 'pending')
  })

  const tribunalesAprobados = computed(() => {
    return tribunals.value.filter(t => t.generalStatus === 'approved')
  })

  const setActiveTab = newTab => {
    activeTab.value = newTab
    currentPage.value = 1
    lastVisible.value = null
  }

  const setSearchQuery = query => {
    searchQuery.value = query
  }

  const fetchAllTribunals = async (options = {}) => {
    const { pageNumber = 1, pageSize: size = 10 } = options
    currentPage.value = pageNumber
    pageSize.value = size

    if (pageNumber === 1) {
      lastVisible.value = null
    } else {
      lastVisible.value = tribunalsData.value?.lastVisible || null
    }

    await refetch()
  }

  return {
    tribunals,
    filteredTribunals,
    tribunalesPendientes,
    tribunalesAprobados,
    loading: isLoading,
    pagination,
    visiblePages,
    searchQuery,
    activeTab,
    fetchAllTribunals,
    setActiveTab,
    setSearchQuery
  }
}
