import { ref, computed } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import {
  createProfileTribunal,
  updateTribunal1Approval,
  updateTribunal2Approval,
  fetchProfileTribunals,
  fetchProfileTribunalsByDocente,
  hasAssignedTribunals
} from '@/services/profileTribunalService'
import { getDocentesWithStats } from '@/services/docenteStatsService'

export const useProfileTribunals = () => {
  const queryClient = useQueryClient()
  const tribunalOptions = ref([])
  const loading = ref(false)

  const loadTribunals = async () => {
    loading.value = true
    try {
      const docentesStats = await getDocentesWithStats()

      tribunalOptions.value = docentesStats.map(docente => {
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

      tribunalOptions.value.sort((a, b) => a.stats.tribunalesEnCurso - b.stats.tribunalesEnCurso)

    } catch (error) {
      console.error('Error cargando docentes para tribunales:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  const assignTribunalsMutation = useMutation({
    mutationFn: async ({ profileData, tribunalData }) => {
      return await createProfileTribunal(profileData, tribunalData)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profileTribunals'] })
      queryClient.invalidateQueries({ queryKey: ['directoraProfiles'] })
      queryClient.invalidateQueries({ queryKey: ['hasAssignedTribunals'] })
    },
    onError: error => {
      console.error('Error asignando tribunales:', error)
      throw error
    }
  })

  const assignTribunals = async (profileData, tribunal1Id, tribunal2Id) => {
    if (tribunalOptions.value.length === 0) {
      await loadTribunals()
    }

    const selectedTribunal1 = tribunalOptions.value.find(
      t => t.id === tribunal1Id
    )
    const selectedTribunal2 = tribunalOptions.value.find(
      t => t.id === tribunal2Id
    )

    if (!selectedTribunal1 || !selectedTribunal2) {
      throw new Error('Uno o ambos tribunales no encontrados')
    }

    const tribunalData = {
      tribunal1Id: tribunal1Id,
      tribunal1: selectedTribunal1.fullName,
      tribunal2Id: tribunal2Id,
      tribunal2: selectedTribunal2.fullName,
    }

    return await assignTribunalsMutation.mutateAsync({
      profileData,
      tribunalData
    })
  }

  const approveTribunal1Mutation = useMutation({
    mutationFn: async ({ profileTribunalId }) => {
      return await updateTribunal1Approval(profileTribunalId, 'approved')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profileTribunals'] })
      queryClient.invalidateQueries({ queryKey: ['docenteProfileTribunals'] })
    },
    onError: error => {
      console.error('Error aprobando perfil (tribunal 1):', error)
      throw error
    }
  })

  const approveTribunal2Mutation = useMutation({
    mutationFn: async ({ profileTribunalId }) => {
      return await updateTribunal2Approval(profileTribunalId, 'approved')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profileTribunals'] })
      queryClient.invalidateQueries({ queryKey: ['docenteProfileTribunals'] })
    },
    onError: error => {
      console.error('Error aprobando perfil (tribunal 2):', error)
      throw error
    }
  })

  const approveTribunal = async (profileTribunalId, tribunalRole) => {
    if (tribunalRole === 'tribunal1') {
      return await approveTribunal1Mutation.mutateAsync({ profileTribunalId })
    } else if (tribunalRole === 'tribunal2') {
      return await approveTribunal2Mutation.mutateAsync({ profileTribunalId })
    } else {
      throw new Error('Rol de tribunal inválido')
    }
  }

  return {
    tribunalOptions,
    loading,
    loadTribunals,
    assignTribunals,
    approveTribunal,
    isAssigning: assignTribunalsMutation.isPending,
    isApproving:
      approveTribunal1Mutation.isPending || approveTribunal2Mutation.isPending
  }
}

export const useProfileTribunalsQuery = (filters = {}) => {
  return useQuery({
    queryKey: ['profileTribunals', filters],
    queryFn: () => fetchProfileTribunals(filters),
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false
  })
}

export const useDocenteProfileTribunals = docenteId => {
  return useQuery({
    queryKey: ['docenteProfileTribunals', docenteId],
    queryFn: () => fetchProfileTribunalsByDocente(docenteId),
    enabled: !!docenteId,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false
  })
}

export const useHasAssignedTribunals = profileId => {
  return useQuery({
    queryKey: ['hasAssignedTribunals', profileId],
    queryFn: async () => {
      if (!profileId) return false
      try {
        return await hasAssignedTribunals(profileId)
      } catch (error) {
        console.error('Error checking assigned tribunals:', error)
        return false
      }
    },
    enabled: !!profileId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: false
  })
}
