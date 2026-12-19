import { ref } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { fetchTutorProjects } from '@/services/tutorProjectService'

export const useTutorProjects = () => {
  const { getCurrentUser } = useAuth()
  const projects = ref([])
  const loading = ref(false)
  const pagination = ref({
    currentPage: 1,
    pageSize: 10,
    totalProjects: 0,
    totalPages: 1,
    hasMore: false,
    hasPrevious: false,
  })
  const visiblePages = ref([1])
  const lastVisible = ref(null)

  const fetchProjects = async ({ pageNumber = 1, pageSize = 10 } = {}) => {
    loading.value = true

    try {
      const user = getCurrentUser()
      const userId = user?.id

      const result = await fetchTutorProjects(userId, pageNumber, pageSize, lastVisible.value)

      projects.value = result.projects
      pagination.value = result.pagination
      visiblePages.value = result.visiblePages
      lastVisible.value = result.lastVisible
    } catch (error) {
      console.error('Error fetching tutor projects:', error)
      projects.value = []
      pagination.value = {
        currentPage: 1,
        pageSize,
        totalProjects: 0,
        totalPages: 1,
        hasMore: false,
        hasPrevious: false,
      }
      visiblePages.value = [1]
      lastVisible.value = null
    } finally {
      loading.value = false
    }
  }

  return {
    projects,
    loading,
    pagination,
    visiblePages,
    fetchProjects,
  }
}
