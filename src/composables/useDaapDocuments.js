import { ref, computed, unref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchDaapDocumentsByType } from '@/services/daapService'

export const useDaapDocuments = (type) => {
  const searchQuery = ref('')
  const activeTab = ref('pendientes')
  const currentPage = ref(1)
  const pageSize = ref(10)

  const {
    data: queryData,
    isLoading: loading,
    refetch,
    error,
  } = useQuery({
    queryKey: computed(() => ['daapDocuments', unref(type), activeTab.value]),
    queryFn: () => fetchDaapDocumentsByType(unref(type), activeTab.value),
    staleTime: 2 * 60 * 1000,
  })

  const documents = computed(() => queryData.value || [])

  const filteredDocuments = computed(() => {
    if (!searchQuery.value) return documents.value

    const q = searchQuery.value.toLowerCase()
    return documents.value.filter((item) =>
      item.studentName?.toLowerCase().includes(q) ||
      item.topicTitle?.toLowerCase().includes(q) ||
      item.career?.toLowerCase().includes(q) ||
      item.modalidad?.toLowerCase().includes(q)
    )
  })

  const totalItems = computed(() => filteredDocuments.value.length)
  const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / pageSize.value)))

  const paginatedDocuments = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value
    return filteredDocuments.value.slice(start, start + pageSize.value)
  })

  const pagination = computed(() => ({
    currentPage: currentPage.value,
    pageSize: pageSize.value,
    totalUsers: totalItems.value,
    totalPages: totalPages.value,
    hasMore: currentPage.value < totalPages.value,
    hasPrevious: currentPage.value > 1,
  }))

  const visiblePages = computed(() => {
    const pages = []
    for (let i = 1; i <= totalPages.value; i += 1) {
      pages.push(i)
    }
    return pages
  })

  const setActiveTab = async (tab) => {
    activeTab.value = tab
    currentPage.value = 1
    await refetch()
  }

  const setSearchQuery = (value) => {
    searchQuery.value = value
    currentPage.value = 1
  }

  const goToPage = (page) => {
    currentPage.value = page
  }

  return {
    documents,
    filteredDocuments,
    paginatedDocuments,
    loading,
    error,
    searchQuery,
    activeTab,
    pagination,
    visiblePages,
    setActiveTab,
    setSearchQuery,
    goToPage,
    refetch,
  }
}
