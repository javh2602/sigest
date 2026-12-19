import { useMutation, useQueryClient } from '@tanstack/vue-query'
import {
  addProjectDraft,
  getProjectDrafts,
  getProjectByStudentId,
  getProjectById,
  createProject
} from '@/services/projectService'

export { addProjectDraft, getProjectDrafts, getProjectByStudentId, getProjectById }

export const useCreateProject = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
    onError: (error) => {
      console.error('Error creando proyecto:', error)
      throw new Error('Error al crear proyecto: ' + error.message)
    },
  })
}
