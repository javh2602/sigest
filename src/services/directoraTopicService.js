import {
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  getCountFromServer,
  doc,
  updateDoc,
  setDoc
} from 'firebase/firestore';
import { db } from '@/firebase/config';

export const fetchDirectoraTopics = async (
  page = 1,
  pageSize = 10,
  lastVisible = null,
  status = 'pending'
) => {
  try {
    const topicsRef = collection(db, 'topics');

    let constraints = [
      where('asesorApproved', '==', 'approved'),
      orderBy('createdAt', 'desc')
    ];

    if (status === 'pending') {
      constraints.push(where('directoraApproved', '==', 'pending'));
    } else if (status === 'rejected') {
      constraints.push(where('directoraApproved', '==', 'rejected'));
    } else if (status === 'withTutor') {
      constraints.push(where('tutorAsignado', '==', true));
    }

    if (lastVisible && page > 1) {
      constraints.push(startAfter(lastVisible));
    }

    constraints.push(limit(pageSize * 3));

    const q = query(topicsRef, ...constraints);
    const querySnapshot = await getDocs(q);

    const allTopics = querySnapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      .filter(topic => {
        if (status === 'pending') {
          return topic.tutorAsignado === false || !topic.tutorAsignado;
        }
        return true;
      });

    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const topics = allTopics.slice(startIndex, endIndex);

    const newLastVisible = querySnapshot.docs[querySnapshot.docs.length - 1];
    const hasMore = allTopics.length > endIndex;

    console.log(`Topics (${status}) encontrados:`, topics.length);

    const counts = await getDirectoraTopicCounts(status);

    return {
      topics,
      lastVisible: newLastVisible,
      hasMore,
      pagination: {
        currentPage: page,
        pageSize,
        totalTopics: counts.total,
        totalPages: Math.ceil(counts.total / pageSize),
        hasMore,
        hasPrevious: page > 1
      },
      visiblePages: generateVisiblePages(page, Math.ceil(counts.total / pageSize))
    };

  } catch (error) {
    console.error('Error fetching directora topics:', error);
    throw error;
  }
};

const generateVisiblePages = (currentPage, totalPages) => {
  const visiblePages = [];
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, currentPage + 2);

  for (let i = startPage; i <= endPage; i++) {
    visiblePages.push(i);
  }

  return visiblePages;
};

export const getDirectoraTopicCounts = async (status = 'pending') => {
  try {
    const topicsRef = collection(db, 'topics');

    const constraints = [
      where('asesorApproved', '==', 'approved')
    ];

    if (status === 'pending') {
      constraints.push(where('directoraApproved', '==', 'pending'));
    } else if (status === 'rejected') {
      constraints.push(where('directoraApproved', '==', 'rejected'));
    } else if (status === 'withTutor') {
      constraints.push(where('tutorAsignado', '==', true));
    }

    const topicsQuery = query(topicsRef, ...constraints);
    const querySnapshot = await getDocs(topicsQuery);

    const count = querySnapshot.docs.filter(doc => {
      const data = doc.data();
      if (status === 'pending') {
        return data.tutorAsignado === false || !data.tutorAsignado;
      }
      return true;
    }).length;

    return {
      total: count
    };
  } catch (error) {
    console.error('Error getting directora topic counts:', error);
    throw error;
  }
};

export const searchDirectoraTopics = async (searchTerm) => {
  try {
    const topicsRef = collection(db, 'topics');

    const q = query(
      topicsRef,
      where('asesorApproved', '==', 'approved'),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const topics = querySnapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      .filter(topic => topic.tutorAsignado === false || !topic.tutorAsignado);

    return topics.filter(topic =>
      topic.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      topic.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      topic.career?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  } catch (error) {
    console.error('Error searching directora topics:', error);
    throw error;
  }
};

export const aprobarTemaPorDirectora = async (temaId) => {
  try {
    const temaRef = doc(db, 'topics', temaId);
    await updateDoc(temaRef, {
      directoraApproved: 'approved',
      updatedAt: new Date()
    });
    return true;
  } catch (error) {
    console.error('Error al aprobar tema por directora:', error);
    throw error;
  }
};

export const rechazarTemaPorDirectora = async (temaId, reason = '') => {
  try {
    const temaRef = doc(db, 'topics', temaId);
    const updateData = {
      directoraApproved: 'rejected',
      rejectionReason: reason,
      updatedAt: new Date()
    };
    
    await setDoc(temaRef, updateData, { merge: true });
    return true;
  } catch (error) {
    console.error('Error al rechazar tema por directora:', error);
    throw error;
  }
};
