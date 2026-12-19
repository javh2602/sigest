import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchDirectoraTopics } from '@/services/directoraTopicService'

export const useDirectoraTopics = () => {
  const searchQuery = ref('')
  const currentPage = ref(1)
  const pageSize = ref(10)
  const lastVisible = ref(null)
  const currentStatus = ref('pending')

  const {
    data: queryData,
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['directoraTopics', {
      page: currentPage,
      pageSize: pageSize,
      status: currentStatus
    }],
    queryFn: async () => {
      console.log('Consultando directora topics con:', {
        page: currentPage.value,
        pageSize: pageSize.value,
        status: currentStatus.value
      });

      const result = await fetchDirectoraTopics(
        currentPage.value,
        pageSize.value,
        lastVisible.value,
        currentStatus.value
      )

      console.log('Resultado de directora topics:', result);

      lastVisible.value = result.lastVisible
      return result
    },
    staleTime: 2 * 60 * 1000,
    cacheTime: 5 * 60 * 1000,
    keepPreviousData: true,
  })

  const topics = computed(() => queryData.value?.topics || [])
  const pagination = computed(() => queryData.value?.pagination || {
    currentPage: 1,
    pageSize: 10,
    totalTopics: 0,
    totalPages: 1,
    hasMore: false,
    hasPrevious: false,
    withoutTutorCount: 0,
    withTutorCount: 0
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

  const fetchAllTopics = async ({ pageNumber = 1, pageSize: newPageSize = 10 } = {}) => {
    if (pageNumber === 1) {
      lastVisible.value = null
    }

    currentPage.value = pageNumber
    if (newPageSize !== pageSize.value) {
      pageSize.value = newPageSize
    }
    await refetch()
  }

  const setSearchQuery = (query) => {
    searchQuery.value = query
  }

  const setTopicStatus = (status) => {
    if (currentStatus.value !== status) {
      currentStatus.value = status;
      currentPage.value = 1;
      lastVisible.value = null;
      refetch();
    }
  }

  return {
    topics,
    filteredTopics,
    loading,
    pagination,
    visiblePages,
    searchQuery,
    currentStatus,
    fetchAllTopics,
    setSearchQuery,
    setTopicStatus,
    error
  }
}
