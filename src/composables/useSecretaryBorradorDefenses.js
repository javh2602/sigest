import { ref, computed, unref, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  getDoc,
  doc
} from 'firebase/firestore'
import { db } from '@/firebase/config'

const COLLECTION_NAME = 'privateDefenses'

const normalizeView = (view) => {
  if (view === 'tribunal') return 'tribunal'
  return 'tutor'
}

const hasTribunalEvidence = (data) => (
  !!data.cartaAprobacionTribunalesUrl ||
  !!data.cartaAprobacionTribunal1Url ||
  !!data.cartaAprobacionTribunal2Url
)

const hasTutorEvidence = (data) => !!data.cartaAprobacionTutorUrl

const mapDefenseDoc = async (docSnap) => {
  const data = docSnap.data()
  let fullName = data.fullName || 'Sin estudiante'

  if ((!data.fullName || data.fullName === 'Sin estudiante') && data.studentId) {
    try {
      const userSnap = await getDoc(doc(db, 'users', data.studentId))
      if (userSnap.exists()) {
        const userData = userSnap.data()
        fullName = userData.fullName || userData.name || fullName
      }
    } catch {
    }
  }

  return {
    id: docSnap.id,
    fullName,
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
    borradorUrl: data.borradorUrl || null
  }
}

const calculateVisiblePages = (currentPage, totalPages) => {
  const pages = []
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
    return pages
  }

  let start = Math.max(1, currentPage - 2)
  let end = Math.min(totalPages, currentPage + 2)
  if (end - start < 4) {
    if (start === 1) end = Math.min(totalPages, start + 4)
    else start = Math.max(1, end - 4)
  }

  for (let i = start; i <= end; i++) pages.push(i)
  return pages
}

const fetchBorradorDefenses = async (pageNumber = 1, pageSize = 10, tabFilter = 'pendientes', viewFilter = 'tutor') => {
  const firestoreStatus = tabFilter === 'aprobados' ? 'defended' : 'pending'
  const q = query(
    collection(db, COLLECTION_NAME),
    where('status', '==', firestoreStatus),
    orderBy('createdAt', 'desc')
  )

  const snapshot = await getDocs(q)

  const normalizedView = normalizeView(viewFilter)
  const filteredDocs = snapshot.docs.filter((docSnap) => {
    const data = docSnap.data()
    return normalizedView === 'tribunal'
      ? hasTribunalEvidence(data)
      : hasTutorEvidence(data)
  })

  const totalCount = filteredDocs.length
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const safePage = Math.min(Math.max(pageNumber, 1), totalPages)
  const startIndex = (safePage - 1) * pageSize
  const pageDocs = filteredDocs.slice(startIndex, startIndex + pageSize)
  const defenses = await Promise.all(pageDocs.map(mapDefenseDoc))

  return {
    defenses,
    pagination: {
      currentPage: safePage,
      pageSize,
      totalDefenses: totalCount,
      totalPages,
      hasMore: safePage < totalPages,
      hasPrevious: safePage > 1
    },
    visiblePages: calculateVisiblePages(safePage, totalPages)
  }
}

export const useSecretaryBorradorDefenses = (viewFilterRef = ref('tutor')) => {
  const activeTab = ref('pendientes')
  const searchQuery = ref('')
  const currentPage = ref(1)
  const pageSize = ref(10)

  const {
    data: defensesData,
    isLoading,
    refetch
  } = useQuery({
    queryKey: [
      'secretaryBorradorDefenses',
      activeTab,
      currentPage,
      pageSize,
      computed(() => normalizeView(unref(viewFilterRef)))
    ],
    queryFn: () =>
      fetchBorradorDefenses(
        currentPage.value,
        pageSize.value,
        activeTab.value,
        normalizeView(unref(viewFilterRef))
      ),
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false
  })

  const defenses = computed(() => defensesData.value?.defenses || [])
  const pagination = computed(() => defensesData.value?.pagination || {
    currentPage: 1,
    pageSize: 10,
    totalDefenses: 0,
    totalPages: 1,
    hasMore: false,
    hasPrevious: false
  })
  const visiblePages = computed(() => defensesData.value?.visiblePages || [])

  const filteredDefenses = computed(() => {
    if (!searchQuery.value.trim()) return defenses.value

    const q = searchQuery.value.toLowerCase()
    return defenses.value.filter(defense => {
      const fullName = (defense.fullName || '').toLowerCase()
      const topicTitle = (defense.topicTitle || '').toLowerCase()
      return fullName.includes(q) || topicTitle.includes(q)
    })
  })

  const setActiveTab = (newTab) => {
    activeTab.value = newTab
    currentPage.value = 1
  }

  const setSearchQuery = (query) => {
    searchQuery.value = query
  }

  const fetchAllDefenses = async (options = {}) => {
    const { pageNumber = 1, pageSize: size = 10 } = options
    currentPage.value = pageNumber
    pageSize.value = size
    await refetch()
  }

  watch(
    () => normalizeView(unref(viewFilterRef)),
    () => {
      currentPage.value = 1
      searchQuery.value = ''
      refetch()
    }
  )

  return {
    defenses,
    filteredDefenses,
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
