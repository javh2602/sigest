import { ref } from 'vue'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { aprobarTema, rechazarTema } from '@/services/docenteTopicService'

export const useDocenteTopicApproval = () => {
  const queryClient = useQueryClient()
  const approving = ref(false)
  const rejecting = ref(false)

  const approveTopicMutation = useMutation({
    mutationFn: async (topicId) => {
      return await aprobarTema(topicId)
    },
    onSuccess: (_, topicId) => {
      queryClient.invalidateQueries({
        queryKey: ['topic']
      })

      queryClient.invalidateQueries({
        queryKey: ['docenteTopics']
      })
    },
    onError: (error) => {
      console.error('Error al aprobar tema:', error)
      throw error
    }
  })

  const rejectTopicMutation = useMutation({
    mutationFn: async ({ topicId, motivo }) => {
      return await rechazarTema(topicId, motivo)
    },
    onSuccess: (_, { topicId }) => {
      queryClient.invalidateQueries({
        queryKey: ['topic']
      })

      queryClient.invalidateQueries({
        queryKey: ['docenteTopics']
      })
    },
    onError: (error) => {
      console.error('Error al rechazar tema:', error)
      throw error
    }
  })

  const approveTopic = async (topicId) => {
    approving.value = true
    try {
      await approveTopicMutation.mutateAsync(topicId)
    } finally {
      approving.value = false
    }
  }

  const rejectTopic = async (topicId, motivo = '') => {
    rejecting.value = true
    try {
      await rejectTopicMutation.mutateAsync({ topicId, motivo })
    } finally {
      rejecting.value = false
    }
  }

  return {
    approveTopic,
    rejectTopic,
    approving,
    rejecting,
    isApproving: approveTopicMutation.isPending,
    isRejecting: rejectTopicMutation.isPending
  }
}
