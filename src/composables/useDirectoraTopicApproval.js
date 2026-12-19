import { ref } from 'vue'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { aprobarTemaPorDirectora, rechazarTemaPorDirectora } from '@/services/directoraTopicService'

export const useDirectoraTopicApproval = () => {
  const queryClient = useQueryClient()
  const isApproving = ref(false)
  const isRejecting = ref(false)

  const approveTopicMutation = useMutation({
    mutationFn: async (topicId) => {
      return await aprobarTemaPorDirectora(topicId)
    },
    onSuccess: (_, topicId) => {
      queryClient.invalidateQueries({ queryKey: ['directoraTopics'] })
      queryClient.invalidateQueries({ queryKey: ['topic', topicId] })
    },
    onError: (error) => {
      console.error('Error aprobando tema por directora:', error)
      throw error
    }
  })

  const rejectTopicMutation = useMutation({
    mutationFn: async ({ topicId, reason }) => {
      return await rechazarTemaPorDirectora(topicId, reason)
    },
    onSuccess: (_, variables) => {
      const topicId = variables.topicId;
      queryClient.invalidateQueries({ queryKey: ['directoraTopics'] })
      queryClient.invalidateQueries({ queryKey: ['topic', topicId] })
    },
    onError: (error) => {
      console.error('Error rechazando tema por directora:', error)
      throw error
    }
  })

  const approveTopic = async (topicId) => {
    isApproving.value = true
    try {
      await approveTopicMutation.mutateAsync(topicId)
    } finally {
      isApproving.value = false
    }
  }

  const rejectTopic = async (topicId, reason = '') => {
    isRejecting.value = true
    try {
      await rejectTopicMutation.mutateAsync({ topicId, reason })
    } finally {
      isRejecting.value = false
    }
  }

  return {
    approveTopic,
    rejectTopic,
    isApproving,
    isRejecting
  }
}
