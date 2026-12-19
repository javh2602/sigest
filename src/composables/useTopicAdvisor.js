import { ref } from 'vue'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { updateTopicAdvisor } from '@/services/topicService'
import { getDocentesWithStats } from '@/services/docenteStatsService'

export const useTopicAdvisor = () => {
  const queryClient = useQueryClient()
  const advisorOptions = ref([])
  const loading = ref(false)

  const loadAdvisors = async () => {
    loading.value = true
    try {
      const docentesStats = await getDocentesWithStats()

      advisorOptions.value = docentesStats.map(docente => {
        return {
          id: docente.id,
          fullName: docente.fullName,
          email: docente.email,
          especialidad: docente.especialidad,
          displayName: `${docente.fullName} - ${docente.especialidad}`,
          stats: {
            temasTotal: docente.temasTotal,
            temasEnCurso: docente.temasEnCurso,
            temasConcluidos: docente.temasConcluidos,
            perfilesTotal: docente.perfilesTotal,
            perfilesEnCurso: docente.perfilesEnCurso,
            perfilesConcluidos: docente.perfilesConcluidos,
            tribunalesTotal: docente.tribunalesTotal,
            tribunalesEnCurso: docente.tribunalesEnCurso,
            tribunalesConcluidos: docente.tribunalesConcluidos
          }
        }
      })

      advisorOptions.value.sort((a, b) => a.stats.temasEnCurso - b.stats.temasEnCurso)

    } catch (error) {
      console.error('Error cargando asesores:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const assignAdvisorMutation = useMutation({
    mutationFn: async ({ topicId, advisorData }) => {
      return await updateTopicAdvisor(topicId, advisorData)
    },
    onSuccess: (_, { topicId, advisorData }) => {
      queryClient.setQueryData(['topic', { value: topicId }], (oldData) => {
        if (!oldData) return oldData
        return {
          ...oldData,
          asesor: advisorData.asesor,
          asesorId: advisorData.asesorId
        }
      })

      queryClient.invalidateQueries({ queryKey: ['coordinatorTopics'] })
      queryClient.invalidateQueries({ queryKey: ['topic'] })
    },
    onError: (error) => {
      console.error('Error asignando asesor:', error)
      throw error
    }
  })

  const assignAdvisor = async (topicId, advisorId) => {
    if (advisorOptions.value.length === 0) {
      await loadAdvisors()
    }

    const selectedAdvisor = advisorOptions.value.find(
      advisor => advisor.id === advisorId
    )

    if (!selectedAdvisor) {
      throw new Error('Asesor no encontrado')
    }

    const advisorData = {
      asesor: selectedAdvisor.fullName,
      asesorId: advisorId
    }

    return await assignAdvisorMutation.mutateAsync({ topicId, advisorData })
  }

  return {
    advisorOptions,
    loading,
    loadAdvisors,
    assignAdvisor,
    isAssigning: assignAdvisorMutation.isPending
  }
}
