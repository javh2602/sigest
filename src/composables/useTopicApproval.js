import { ref, computed } from 'vue';
import { getActiveTopic } from './useTopics';

const topicApprovalStatus = ref(null);
const loading = ref(false);

export const useTopicApproval = () => {
  const isTopicApproved = computed(() => {
    if (!topicApprovalStatus.value) return false;
    return topicApprovalStatus.value.asesorApproved === 'approved' &&
      topicApprovalStatus.value.directoraApproved === 'approved';
  });

  const checkTopicApproval = async (studentId) => {
    if (!studentId) return false;

    loading.value = true;
    try {
      const topic = await getActiveTopic(studentId);
      topicApprovalStatus.value = topic;
      return isTopicApproved.value;
    } catch (error) {
      console.error('Error checking topic approval:', error);
      return false;
    } finally {
      loading.value = false;
    }
  };

  const updateTopicApprovalStatus = (topic) => {
    topicApprovalStatus.value = topic;
  };

  return {
    isTopicApproved,
    checkTopicApproval,
    updateTopicApprovalStatus,
    loading
  };
};
