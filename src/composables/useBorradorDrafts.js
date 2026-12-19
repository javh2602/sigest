import { ref, computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import {
  createBorradorDraft,
  getBorradorDraftsByProfileTribunalId,
  getBorradorDraftsByStudentId,
  markBorradorDraftAsReviewedByTribunal,
  getBorradorDraftById
} from '@/services/borradorDraftService'
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '@/firebase/config'

export const useBorradorDrafts = (profileTribunalId) => {
  const queryClient = useQueryClient()

  const { data: profileTribunal, isLoading: loadingProfileTribunal } = useQuery({
    queryKey: ['borradorProfileTribunal', profileTribunalId],
    queryFn: async () => {
      if (!profileTribunalId.value) return null
      const tribunalRef = doc(db, 'profileTribunals', profileTribunalId.value)
      const tribunalSnap = await getDoc(tribunalRef)
      if (!tribunalSnap.exists()) return null
      return { id: tribunalSnap.id, ...tribunalSnap.data() }
    },
    enabled: computed(() => !!profileTribunalId.value),
    staleTime: 2 * 60 * 1000
  })

  const { data: drafts, isLoading: loadingDrafts, refetch: refetchDrafts } = useQuery({
    queryKey: ['borradorDrafts', profileTribunalId],
    queryFn: () => getBorradorDraftsByProfileTribunalId(profileTribunalId.value),
    enabled: computed(() => !!profileTribunalId.value),
    staleTime: 2 * 60 * 1000
  })

  const loading = computed(() => loadingProfileTribunal.value || loadingDrafts.value)

  const createDraftMutation = useMutation({
    mutationFn: createBorradorDraft,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['borradorDrafts', profileTribunalId.value],
        exact: true
      })
    }
  })

  const markAsReviewedMutation = useMutation({
    mutationFn: ({ draftId, tribunalRole }) =>
      markBorradorDraftAsReviewedByTribunal(draftId, tribunalRole),
    onSuccess: () => {
      queryClient.invalidateQueries(['borradorDrafts'])
      queryClient.invalidateQueries(['borradorProfileTribunal'])
      queryClient.invalidateQueries(['studentBorradorDrafts'])
      queryClient.invalidateQueries(['studentBorradorTribunal'])
    }
  })

  const uploadDraft = async (draftData) => {
    return createDraftMutation.mutateAsync(draftData)
  }

  const markDraftAsReviewed = async (draftId, tribunalRole) => {
    return markAsReviewedMutation.mutateAsync({ draftId, tribunalRole })
  }

  return {
    profileTribunal,
    drafts,
    loading,
    isLoadingProfileTribunal: loadingProfileTribunal,
    isLoadingDrafts: loadingDrafts,
    uploadDraft,
    markDraftAsReviewed,
    isUploading: createDraftMutation.isPending,
    isMarkingAsReviewed: markAsReviewedMutation.isPending,
    refetchDrafts
  }
}

export const useStudentBorradorDrafts = (studentId) => {
  const queryClient = useQueryClient()

  const { data: profileTribunal, isLoading: loadingProfileTribunal } = useQuery({
    queryKey: ['studentBorradorTribunal', studentId],
    queryFn: async () => {
      if (!studentId.value && !studentId) return null
      const idValue = studentId.value || studentId
      const tribunalsRef = collection(db, 'profileTribunals')
      const q = query(tribunalsRef, where('studentId', '==', idValue))
      const querySnapshot = await getDocs(q)

      if (querySnapshot.empty) return null

      const doc = querySnapshot.docs[0]
      return { id: doc.id, ...doc.data() }
    },
    enabled: computed(() => !!(studentId.value || studentId)),
    staleTime: 2 * 60 * 1000
  })

  const { data: drafts, isLoading: loadingDrafts, refetch } = useQuery({
    queryKey: ['studentBorradorDrafts', studentId],
    queryFn: () => getBorradorDraftsByStudentId(studentId.value || studentId),
    enabled: computed(() => !!(studentId.value || studentId)),
    staleTime: 2 * 60 * 1000
  })

  const createDraftMutation = useMutation({
    mutationFn: createBorradorDraft,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['studentBorradorDrafts', studentId.value || studentId],
        exact: true
      })
    }
  })

  const uploadDraft = async (draftData) => {
    return createDraftMutation.mutateAsync(draftData)
  }

  return {
    profileTribunal,
    drafts,
    loading: computed(() => loadingProfileTribunal.value || loadingDrafts.value),
    isLoadingProfileTribunal: loadingProfileTribunal,
    isLoadingDrafts: loadingDrafts,
    uploadDraft,
    isUploading: createDraftMutation.isPending,
    refetch
  }
}
