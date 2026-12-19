import { ref, computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { fetchTutorDefensaPublicaProfiles } from '@/services/defensaPublicaTutorService'

export const useTutorDefensaPublicaProfiles = () => {
  const searchQuery = ref('')
  const activeTab = ref('pendientes')
  const currentPage = ref(1)
  const pageSize = ref(10)
  const lastVisible = ref(null)
  const tutorId = ref(null)

  const {
    data: queryData,
    isLoading: loading,
    error,
    refetch
  } = useQuery({
    queryKey: ['tutorDefensaPublicaProfiles', {
      page: currentPage,
      pageSize: pageSize,
      tab: activeTab,
      tutorId: tutorId
    }],
    queryFn: async () => {
      if (!tutorId.value) {
        const sessionTutorId = sessionStorage.getItem('userId')
        if (sessionTutorId) {
          tutorId.value = sessionTutorId
        } else {
          return { profiles: [], pagination: {} }
        }
      }
      const result = await fetchTutorDefensaPublicaProfiles(
        tutorId.value,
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
    enabled: computed(() => !!tutorId.value || !!sessionStorage.getItem('userId'))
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
    const q = searchQuery.value.toLowerCase()
    return profiles.value.filter(profile =>
      profile.studentName?.toLowerCase().includes(q) ||
      profile.profileName?.toLowerCase().includes(q) ||
      profile.career?.toLowerCase().includes(q) ||
      profile.modalidad?.toLowerCase().includes(q)
    )
  })

  const fetchProfiles = async ({ pageNumber = 1, pageSize: newPageSize = 10, tutorIdParam = null } = {}) => {
    if (pageNumber === 1) lastVisible.value = null
    currentPage.value = pageNumber
    if (newPageSize !== pageSize.value) pageSize.value = newPageSize
    if (tutorIdParam) tutorId.value = tutorIdParam
    else if (!tutorId.value) tutorId.value = sessionStorage.getItem('userId')
    await refetch()
  }

  const setActiveTab = async (tab) => {
    activeTab.value = tab
    currentPage.value = 1
    lastVisible.value = null
    await refetch()
  }

  const setSearchQuery = (q) => { searchQuery.value = q }
  const setTutorId = (id) => { tutorId.value = id }

  return {
    profiles,
    filteredProfiles,
    loading,
    pagination,
    visiblePages,
    searchQuery,
    activeTab,
    fetchProfiles,
    setActiveTab,
    setSearchQuery,
    setTutorId,
    error
  }
}
