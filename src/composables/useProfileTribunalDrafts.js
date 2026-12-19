import { ref, computed } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import {
  createProfileTribunalDraft,
  getProfileTribunalDraftsByProfileTribunalId,
  getProfileTribunalDraftsByStudentId,
  markDraftAsReviewedByTribunal,
  getProfileTribunalDraftById
} from '@/services/profileTribunalDraftService'
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore'
import { db } from '@/firebase/config'

export const useProfileTribunalDrafts = (profileTribunalId) => {
  const queryClient = useQueryClient()

  const { data: profileTribunal, isLoading: loadingProfileTribunal } = useQuery({
    queryKey: ['profileTribunal', profileTribunalId],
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
    queryKey: ['profileTribunalDrafts', profileTribunalId],
    queryFn: () => getProfileTribunalDraftsByProfileTribunalId(profileTribunalId.value),
    enabled: computed(() => !!profileTribunalId.value),
    staleTime: 2 * 60 * 1000
  })

  const loading = computed(() => loadingProfileTribunal.value || loadingDrafts.value)

  const createDraftMutation = useMutation({
    mutationFn: createProfileTribunalDraft,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['profileTribunalDrafts', profileTribunalId.value],
        exact: true
      })
    }
  })

  const markAsReviewedMutation = useMutation({
    mutationFn: ({ draftId, tribunalRole }) =>
      markDraftAsReviewedByTribunal(draftId, tribunalRole),
    onSuccess: () => {
      queryClient.invalidateQueries(['profileTribunalDrafts'])
      queryClient.invalidateQueries(['profileTribunal'])
      queryClient.invalidateQueries(['studentProfileTribunalDrafts'])
      queryClient.invalidateQueries(['studentProfileTribunal'])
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

export const useStudentProfileTribunalDrafts = (studentId) => {
  const queryClient = useQueryClient()

  const { data: profileTribunal, isLoading: loadingProfileTribunal } = useQuery({
    queryKey: ['studentProfileTribunal', studentId],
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
    queryKey: ['studentProfileTribunalDrafts', studentId],
    queryFn: () => getProfileTribunalDraftsByStudentId(studentId.value || studentId),
    enabled: computed(() => !!(studentId.value || studentId)),
    staleTime: 2 * 60 * 1000
  })

  const createDraftMutation = useMutation({
    mutationFn: createProfileTribunalDraft,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['studentProfileTribunalDrafts', studentId.value || studentId],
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

export const useProfileTribunalDraft = (draftId) => {
  const { data: draft, isLoading, refetch } = useQuery({
    queryKey: ['profileTribunalDraft', draftId],
    queryFn: () => getProfileTribunalDraftById(draftId.value),
    enabled: computed(() => !!draftId.value),
    staleTime: 2 * 60 * 1000
  })

  return {
    draft,
    loading: isLoading,
    refetch
  }
}
