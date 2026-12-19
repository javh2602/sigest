import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchDocenteTopics } from '@/services/docenteTopicService'

export const useDocenteTopics = () => {
  const searchQuery = ref('')
  const activeTab = ref('pendientes')
  const currentPage = ref(1)
  const pageSize = ref(10)
  const lastVisible = ref(null)
  const asesorId = ref(null)

  const {
    data: queryData,
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['docenteTopics', {
      page: currentPage,
      pageSize: pageSize,
      tab: activeTab,
      asesorId: asesorId
    }],
    queryFn: async () => {
      if (!asesorId.value) return { topics: [], pagination: {} }

      const result = await fetchDocenteTopics(
        asesorId.value,
        currentPage.value,
        pageSize.value,
        lastVisible.value,
        activeTab.value
      )
      lastVisible.value = result.lastVisible
      return result
    },
    staleTime: 2 * 60 * 1000,
    cacheTime: 5 * 60 * 1000,
    keepPreviousData: true,
    enabled: computed(() => !!asesorId.value)
  })

  const topics = computed(() => queryData.value?.topics || [])
  const pagination = computed(() => queryData.value?.pagination || {
    currentPage: 1,
    pageSize: 10,
    totalTopics: 0,
    totalPages: 1,
    hasMore: false,
    hasPrevious: false,
  })
  const visiblePages = computed(() => queryData.value?.visiblePages || [1])

  const filteredTopics = computed(() => {
    if (!searchQuery.value) return topics.value

    const query = searchQuery.value.toLowerCase()
    return topics.value.filter(topic =>
      topic.fullName?.toLowerCase().includes(query) ||
      topic.topicTitle?.toLowerCase().includes(query)
    )
  })

  const temasPendientes = computed(() =>
    topics.value.filter(topic => topic.asesorApproved === 'pending')
  )

  const temasAprobados = computed(() =>
    topics.value.filter(topic => topic.asesorApproved === 'approved')
  )

  const temasRechazados = computed(() =>
    topics.value.filter(topic => topic.directoraApproved === 'rejected')
  )

  const fetchAllTopics = async ({ pageNumber = 1, pageSize: newPageSize = 10, docenteId = null } = {}) => {
    if (pageNumber === 1) {
      lastVisible.value = null
    }

    currentPage.value = pageNumber
    if (newPageSize !== pageSize.value) {
      pageSize.value = newPageSize
    }
    if (docenteId) {
      asesorId.value = docenteId
    }
    await refetch()
  }

  const setActiveTab = async (tab) => {
    activeTab.value = tab
    currentPage.value = 1
    lastVisible.value = null
    await refetch()
  }

  const setSearchQuery = (query) => {
    searchQuery.value = query
  }

  const setAsesorId = (id) => {
    asesorId.value = id
  }

  return {
    topics,
    filteredTopics,
    temasPendientes,
    temasAprobados,
    temasRechazados,
    loading,
    pagination,
    visiblePages,
    searchQuery,
    activeTab,
    fetchAllTopics,
    setActiveTab,
    setSearchQuery,
    setAsesorId,
    error
  }
}
