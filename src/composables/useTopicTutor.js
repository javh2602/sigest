import { ref } from 'vue'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { updateTopicTutor } from '@/services/topicService'
import { getDocentesWithStats } from '@/services/docenteStatsService'
import { useProfiles } from '@/composables/useProfiles'

export const useTopicTutor = () => {
  const queryClient = useQueryClient()
  const { createProfile } = useProfiles()
  const tutorOptions = ref([])
  const loading = ref(false)

  const loadTutors = async () => {
    loading.value = true
    try {
      const docentesStats = await getDocentesWithStats()

      tutorOptions.value = docentesStats.map(docente => {
        return {
          id: docente.id,
          fullName: docente.fullName,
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

      tutorOptions.value.sort((a, b) => a.stats.perfilesEnCurso - b.stats.perfilesEnCurso)

    } catch (error) {
      console.error('Error cargando tutores:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const assignTutorMutation = useMutation({
    mutationFn: async ({ topicId, tutorData, topicFullData }) => {
      await updateTopicTutor(topicId, tutorData)

      const profileData = {
        id: topicFullData.id,
        topicTitle: topicFullData.topicTitle,
        studentId: topicFullData.studentId,
        fullName: topicFullData.fullName,
        career: topicFullData.career,
        modalidad: topicFullData.modalidad,
        graduationDate: topicFullData.graduationDate,
        tutorId: tutorData.tutorId,
        tutor: tutorData.tutor
      }

      await createProfile(profileData)

      return { tutorAsignado: true }
    },
    onSuccess: async (_, { topicId, tutorData }) => {
      queryClient.setQueryData(['topic', { value: topicId }], (oldData) => {
        if (!oldData) return oldData
        return {
          ...oldData,
          tutorAsignado: true,
          tutor: tutorData.tutor,
          tutorId: tutorData.tutorId
        }
      })

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['directoraTopics'] }),
        queryClient.invalidateQueries({ queryKey: ['topic', { value: topicId }] })
      ])
    },
    onError: (error) => {
      console.error('Error asignando tutor:', error)
      throw error
    }
  })

  const assignTutor = async (topicId, tutorId, topicFullData = null) => {
    if (tutorOptions.value.length === 0) {
      await loadTutors()
    }

    const selectedTutor = tutorOptions.value.find(
      tutor => tutor.id === tutorId
    )

    if (!selectedTutor) {
      throw new Error('Tutor no encontrado')
    }

    const tutorData = {
      tutor: selectedTutor.fullName,
      tutorId: tutorId
    }

    return await assignTutorMutation.mutateAsync({
      topicId,
      tutorData,
      topicFullData
    })
  }

  return {
    tutorOptions,
    loading,
    loadTutors,
    assignTutor,
    isAssigning: assignTutorMutation.isPending
  }
}
