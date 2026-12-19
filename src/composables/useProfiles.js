import { ref, computed } from 'vue';
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import {
  createAcademicProfile,
  getStudentProfile,
  getProfileById,
  updateAcademicProfile,
  getAllProfiles,
  deactivateProfile,
  hasActiveProfile
} from '@/services/profileService';

export const useProfiles = () => {
  const queryClient = useQueryClient();

  const useStudentProfile = (studentId, options = {}) => {
    return useQuery({
      queryKey: ['student-profile', studentId],
      queryFn: () => getStudentProfile(studentId),
      enabled: !!studentId,
      staleTime: 5 * 60 * 1000,
      ...options
    });
  };

  const useHasActiveProfile = (studentId, options = {}) => {
    return useQuery({
      queryKey: ['has-active-profile', studentId],
      queryFn: () => hasActiveProfile(studentId),
      enabled: !!studentId,
      staleTime: 5 * 60 * 1000,
      ...options
    });
  };

  const useAllProfiles = (options = {}) => {
    return useQuery({
      queryKey: ['all-profiles'],
      queryFn: getAllProfiles,
      staleTime: 10 * 60 * 1000,
      ...options
    });
  };

  const useProfileById = (profileId, options = {}) => {
    return useQuery({
      queryKey: ['profile', profileId],
      queryFn: () => getProfileById(profileId),
      enabled: !!profileId,
      staleTime: 5 * 60 * 1000,
      ...options
    });
  };

  const createProfileMutation = useMutation({
    mutationFn: createAcademicProfile,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['student-profile', data.studentId] });
      queryClient.invalidateQueries({ queryKey: ['has-active-profile', data.studentId] });
      queryClient.invalidateQueries({ queryKey: ['all-profiles'] });
    },
    onError: (error) => {
      console.error('Error creando perfil académico:', error);
    }
  });

  const updateProfileMutation = useMutation({
    mutationFn: ({ profileId, updateData }) => updateAcademicProfile(profileId, updateData),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      queryClient.invalidateQueries({ queryKey: ['all-profiles'] });
    },
    onError: (error) => {
      console.error('Error actualizando perfil:', error);
    }
  });

  const deactivateProfileMutation = useMutation({
    mutationFn: deactivateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-profile'] });
      queryClient.invalidateQueries({ queryKey: ['has-active-profile'] });
      queryClient.invalidateQueries({ queryKey: ['all-profiles'] });
    },
    onError: (error) => {
      console.error('Error desactivando perfil:', error);
    }
  });

  const isCreating = computed(() => createProfileMutation.isPending);
  const isUpdating = computed(() => updateProfileMutation.isPending);
  const isDeactivating = computed(() => deactivateProfileMutation.isPending);

  const createProfile = async (topicData) => {
    try {
      return await createProfileMutation.mutateAsync(topicData);
    } catch (error) {
      throw error;
    }
  };

  const updateProfile = async (profileId, updateData) => {
    try {
      return await updateProfileMutation.mutateAsync({ profileId, updateData });
    } catch (error) {
      throw error;
    }
  };

  const deactivateProfileById = async (profileId) => {
    try {
      return await deactivateProfileMutation.mutateAsync(profileId);
    } catch (error) {
      throw error;
    }
  };

  return {
    useStudentProfile,
    useHasActiveProfile,
    useAllProfiles,
    useProfileById,

    createProfile,
    updateProfile,
    deactivateProfileById,

    isCreating,
    isUpdating,
    isDeactivating,

    createProfileMutation,
    updateProfileMutation,
    deactivateProfileMutation
  };
};
