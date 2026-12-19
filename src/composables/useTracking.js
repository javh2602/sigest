import { ref, computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { getTrackingTopics, updateTrackingData } from '@/services/trackingService'

export const useTracking = () => {
  const queryClient = useQueryClient()
  const searchTerm = ref('')
  const currentPage = ref(1)
  const pageSize = ref(10)

  const { data: allTrackingData, isLoading, error } = useQuery({
    queryKey: ['tracking'],
    queryFn: getTrackingTopics,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false
  })

  const filteredData = computed(() => {
    if (!allTrackingData.value) return []
    
    if (!searchTerm.value) return allTrackingData.value

    const lowerTerm = searchTerm.value.toLowerCase()
    return allTrackingData.value.filter(item => 
      item.titulo.toLowerCase().includes(lowerTerm) ||
      item.egresado.toLowerCase().includes(lowerTerm) ||
      item.carrera.toLowerCase().includes(lowerTerm)
    )
  })

  const paginatedData = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredData.value.slice(start, end)
  })

  const totalPages = computed(() => {
    return Math.ceil(filteredData.value.length / pageSize.value) || 1
  })

  const visiblePages = computed(() => {
    const total = totalPages.value
    const current = currentPage.value
    const pages = []

    if (total <= 5) {
      for (let i = 1; i <= total; i++) pages.push(i)
    } else {
      let start = Math.max(1, current - 2)
      let end = Math.min(total, current + 2)

      if (end - start < 4) {
        if (start === 1) end = Math.min(total, start + 4)
        else start = Math.max(1, end - 4)
      }

      for (let i = start; i <= end; i++) pages.push(i)
    }
    return pages
  })

  const updateMutation = useMutation({
    mutationFn: ({ topicId, data }) => updateTrackingData(topicId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tracking'])
    }
  })

  return {
    trackingData: paginatedData,
    isLoading,
    error,
    searchTerm,
    currentPage,
    pageSize,
    totalPages,
    visiblePages,
    updateTracking: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending
  }
}

