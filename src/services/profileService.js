import {
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import { getCurrentTimestamp, calculateExpirationTimestamp } from '@/utils/dateUtils';

export const createAcademicProfile = async (topicData) => {
  try {
    const profileData = {
      topicId: topicData.id,
      title: topicData.topicTitle,
      topicTitle: topicData.topicTitle,

      studentId: topicData.studentId,
      studentName: topicData.fullName,
      fullName: topicData.fullName,
      career: topicData.career,
      modalidad: topicData.modalidad,
      graduationDate: topicData.graduationDate,

      tutorId: topicData.tutorId,
      tutor: topicData.tutor,
      tutorAssignedAt: getCurrentTimestamp(),
      assignmentDate: getCurrentTimestamp(),
      dueDate: calculateExpirationTimestamp(),

      status: 'active',
      tutorApproved: 'pending',

      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const profilesRef = collection(db, 'profiles');
    const docRef = await addDoc(profilesRef, profileData);

    return {
      id: docRef.id,
      ...profileData
    };
  } catch (error) {
    console.error('Error creando perfil académico:', error);
    throw error;
  }
};

export const getStudentProfile = async (studentId) => {
  try {
    const profilesRef = collection(db, 'profiles');
    const q = query(
      profilesRef,
      where('studentId', '==', studentId),
      where('status', '==', 'active')
    );

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    const doc = querySnapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data()
    };
  } catch (error) {
    console.error('Error obteniendo perfil del estudiante:', error);
    throw error;
  }
};

export const updateAcademicProfile = async (profileId, updateData) => {
  try {
    const profileRef = doc(db, 'profiles', profileId);

    const dataToUpdate = {
      ...updateData,
      updatedAt: serverTimestamp()
    };

    await updateDoc(profileRef, dataToUpdate);

    return {
      id: profileId,
      ...dataToUpdate
    };
  } catch (error) {
    console.error('Error actualizando perfil académico:', error);
    throw error;
  }
};

export const getAllProfiles = async () => {
  try {
    const profilesRef = collection(db, 'profiles');
    const q = query(profilesRef, where('status', '==', 'active'));

    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return [];
    }

    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      topicTitle: doc.data().title || doc.data().topicTitle,
      fullName: doc.data().studentName || doc.data().fullName,
      tutor: doc.data().tutorName || doc.data().tutor
    }));
  } catch (error) {
    console.error('Error obteniendo todos los perfiles:', error);
    return [];
  }
};

export const getProfileById = async (profileId) => {
  try {
    const profileRef = doc(db, 'profiles', profileId);
    const profileDoc = await getDoc(profileRef);

    if (!profileDoc.exists()) {
      return null;
    }

    const data = profileDoc.data();
    return {
      id: profileDoc.id,
      ...data,
      topicTitle: data.title || data.topicTitle,
      fullName: data.studentName || data.fullName,
      tutor: data.tutorName || data.tutor
    };
  } catch (error) {
    console.error('Error obteniendo perfil por ID:', error);
    throw error;
  }
};

export const deactivateProfile = async (profileId) => {
  try {
    const profileRef = doc(db, 'profiles', profileId);

    await updateDoc(profileRef, {
      status: 'inactive',
      updatedAt: serverTimestamp()
    });

    return true;
  } catch (error) {
    console.error('Error desactivando perfil:', error);
    throw error;
  }
};

export const hasActiveProfile = async (studentId) => {
  try {
    const profile = await getStudentProfile(studentId);
    return profile !== null;
  } catch (error) {
    console.error('Error verificando perfil activo:', error);
    return false;
  }
};

export const markProfileDraftAsCorrected = async (profileId, draftId, reviewerRole = 'Tutor') => {
  try {
    const draftRef = doc(db, 'profileTutorSubmissions', draftId);
    await updateDoc(draftRef, {
      corrected: true,
      reviewedByRole: reviewerRole,
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error('Error marcando borrador de perfil como revisado:', error);
    throw error;
  }
};
