import { markTopicDraftAsCorrected } from '@/services/topicService'

export const useTopicDraftCorrection = () => {
  const markDraftAsCorrected = async (topicId, draftId, reviewerData) => {
    try {
      await markTopicDraftAsCorrected(topicId, draftId, reviewerData)
      return true
    } catch (error) {
      console.error('Error marcando borrador como corregido:', error)
      throw error
    }
  }

  return {
    markDraftAsCorrected
  }
}
