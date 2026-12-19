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

const COLLECTION_NAME = 'privateDefenses'

const formatDefensesResponse = async (
  paginatedDocs,
  totalCount,
  pageNumber,
  pageSize
) => {
  const defenses = paginatedDocs.map(docSnap => {
    const data = docSnap.data()
    return {
      id: docSnap.id,
      fullName: data.fullName || 'Sin estudiante',
      topicTitle: data.topicTitle || 'Sin título',
      career: data.career || 'Sin carrera',
      modalidad: data.modalidad || 'Sin modalidad',
      tutor: data.tutor || 'Sin tutor',
      tribunal1: data.tribunal1 || null,
      tribunal2: data.tribunal2 || null,
      status: data.status || 'pending',
      createdAt: data.createdAt?.toDate
        ? data.createdAt.toDate().toLocaleDateString()
        : '',
      defendedAt: data.defendedAt?.toDate
        ? data.defendedAt.toDate().toLocaleDateString()
        : null,
      cartaAprobacionTutorUrl: data.cartaAprobacionTutorUrl || null,
      cartaAprobacionTribunalesUrl: data.cartaAprobacionTribunalesUrl || null,
      cartaAprobacionTribunal1Url: data.cartaAprobacionTribunal1Url || null,
      cartaAprobacionTribunal2Url: data.cartaAprobacionTribunal2Url || null,
      formulario3Url: data.formulario3Url || null,
      borradorUrl: data.borradorUrl || null,
      borradorAprobadoDappUrl: data.borradorAprobadoDappUrl || null,
      formulario3ResubidoUrl: data.formulario3ResubidoUrl || null,
      actaDefensaPrivadaUrl: data.actaDefensaPrivadaUrl || null,
      borradorFinalUrl: data.borradorFinalUrl || null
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
    defenses,
    pagination: {
      currentPage: pageNumber,
      pageSize,
      totalDefenses: totalCount,
      totalPages,
      hasMore: pageNumber < totalPages,
      hasPrevious: pageNumber > 1
    },
    visiblePages,
    lastVisible: paginatedDocs[paginatedDocs.length - 1] || null
  }
}

const fetchSecretaryDefenses = async (
  pageNumber = 1,
  pageSize = 10,
  lastVisible = null,
  tabFilter = 'pendientes'
) => {
  try {
    if (tabFilter === 'pendientes') {
      const totalQuery = query(
        collection(db, COLLECTION_NAME),
        where('status', '==', 'pending')
      )

      let dataQuery = query(
        collection(db, COLLECTION_NAME),
        where('status', '==', 'pending'),
        orderBy('createdAt', 'desc'),
        limit(pageSize)
      )

      if (pageNumber > 1 && lastVisible) {
        dataQuery = query(
          collection(db, COLLECTION_NAME),
          where('status', '==', 'pending'),
          orderBy('createdAt', 'desc'),
          startAfter(lastVisible),
          limit(pageSize)
        )
      }

      const totalSnapshot = await getCountFromServer(totalQuery)
      const totalCount = totalSnapshot.data().count

      const snapshot = await getDocs(dataQuery)
      const paginatedDocs = snapshot.docs

      return await formatDefensesResponse(
        paginatedDocs,
        totalCount,
        pageNumber,
        pageSize
      )
    }

    const totalQuery = query(
      collection(db, COLLECTION_NAME),
      where('status', '==', 'defended')
    )

    let dataQuery = query(
      collection(db, COLLECTION_NAME),
      where('status', '==', 'defended'),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    )

    if (pageNumber > 1 && lastVisible) {
      dataQuery = query(
        collection(db, COLLECTION_NAME),
        where('status', '==', 'defended'),
        orderBy('createdAt', 'desc'),
        startAfter(lastVisible),
        limit(pageSize)
      )
    }

    const totalSnapshot = await getCountFromServer(totalQuery)
    const totalCount = totalSnapshot.data().count

    const snapshot = await getDocs(dataQuery)
    const paginatedDocs = snapshot.docs

    return await formatDefensesResponse(
      paginatedDocs,
      totalCount,
      pageNumber,
      pageSize
    )
  } catch (error) {
    console.error('Error fetching secretary defenses:', error)
    throw error
  }
}

export const useSecretaryPrivateDefenses = () => {
  const activeTab = ref('pendientes')
  const searchQuery = ref('')
  const currentPage = ref(1)
  const pageSize = ref(10)
  const lastVisible = ref(null)

  const {
    data: defensesData,
    isLoading,
    refetch
  } = useQuery({
    queryKey: [
      'secretaryDefenses',
      activeTab,
      currentPage,
      pageSize,
      lastVisible
    ],
    queryFn: () =>
      fetchSecretaryDefenses(
        currentPage.value,
        pageSize.value,
        lastVisible.value,
        activeTab.value
      ),
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false
  })

  const defenses = computed(() => defensesData.value?.defenses || [])
  const pagination = computed(
    () =>
      defensesData.value?.pagination || {
        currentPage: 1,
        pageSize: 10,
        totalDefenses: 0,
        totalPages: 1,
        hasMore: false,
        hasPrevious: false
      }
  )
  const visiblePages = computed(() => defensesData.value?.visiblePages || [])

  const filteredDefenses = computed(() => {
    if (!searchQuery.value.trim()) return defenses.value

    const query = searchQuery.value.toLowerCase()
    return defenses.value.filter(defense => {
      const fullName = (defense.fullName || '').toLowerCase()
      const topicTitle = (defense.topicTitle || '').toLowerCase()
      return fullName.includes(query) || topicTitle.includes(query)
    })
  })

  const defensasPendientes = computed(() => {
    return defenses.value.filter(d => d.status === 'pending')
  })

  const defensasDefendidos = computed(() => {
    return defenses.value.filter(d => d.status === 'defended')
  })

  const setActiveTab = newTab => {
    activeTab.value = newTab
    currentPage.value = 1
    lastVisible.value = null
  }

  const setSearchQuery = query => {
    searchQuery.value = query
  }

  const fetchAllDefenses = async (options = {}) => {
    const { pageNumber = 1, pageSize: size = 10 } = options
    currentPage.value = pageNumber
    pageSize.value = size

    if (pageNumber === 1) {
      lastVisible.value = null
    } else {
      lastVisible.value = defensesData.value?.lastVisible || null
    }

    await refetch()
  }

  return {
    defenses,
    filteredDefenses,
    defensasPendientes,
    defensasDefendidos,
    loading: isLoading,
    pagination,
    visiblePages,
    searchQuery,
    activeTab,
    fetchAllDefenses,
    setActiveTab,
    setSearchQuery
  }
}
