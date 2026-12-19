import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchSecretaryProfiles } from '@/services/secretaryProfileService'

export const useSecretaryProfiles = () => {
  const searchQuery = ref('')
  const activeTab = ref('pendientes')
  const currentPage = ref(1)
  const pageSize = ref(10)
  const lastVisible = ref(null)

  const {
    data: queryData,
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['secretaryProfiles', {
      page: currentPage,
      pageSize: pageSize,
      tab: activeTab
    }],
    queryFn: async () => {
      const result = await fetchSecretaryProfiles(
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
    keepPreviousData: true
  })

  const profiles = computed(() => queryData.value?.profiles || [])
  const pagination = computed(() => queryData.value?.pagination || {
    currentPage: 1,
    pageSize: 10,
    totalProfiles: 0,
    totalPages: 1,
    hasMore: false,
    hasPrevious: false,
  })
  const visiblePages = computed(() => queryData.value?.visiblePages || [1])

  const filteredProfiles = computed(() => {
    if (!searchQuery.value) return profiles.value

    const query = searchQuery.value.toLowerCase()
    return profiles.value.filter(profile =>
      profile.fullName?.toLowerCase().includes(query) ||
      profile.topicTitle?.toLowerCase().includes(query) ||
      profile.career?.toLowerCase().includes(query) ||
      profile.modalidad?.toLowerCase().includes(query) ||
      profile.tutor?.toLowerCase().includes(query)
    )
  })

  const perfilesPendientes = computed(() =>
    profiles.value.filter(profile => !profile.tutorApproved || profile.tutorApproved === 'pending')
  )

  const perfilesAprobados = computed(() =>
    profiles.value.filter(profile => profile.tutorApproved === 'approved')
  )

  const fetchAllProfiles = async ({ pageNumber = 1, pageSize: newPageSize = 10 } = {}) => {
    if (pageNumber === 1) {
      lastVisible.value = null
    }

    currentPage.value = pageNumber
    if (newPageSize !== pageSize.value) {
      pageSize.value = newPageSize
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

  return {
    profiles,
    filteredProfiles,
    perfilesPendientes,
    perfilesAprobados,
    loading,
    pagination,
    visiblePages,
    searchQuery,
    activeTab,
    fetchAllProfiles,
    setActiveTab,
    setSearchQuery,
    error
  }
}
