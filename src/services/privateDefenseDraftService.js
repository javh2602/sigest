import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/firebase/config';

export const createPrivateDefenseDraft = async (draftData) => {
  try {
    const draftsRef = collection(db, 'privateDefenseSubmissions');
    const docRef = await addDoc(draftsRef, {
      ...draftData,
      corrected: false,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return { id: docRef.id, ...draftData };
  } catch (error) {
    console.error('Error creando borrador de defensa privada:', error);
    throw error;
  }
};

export const getPrivateDefenseDraftById = async (id) => {
  try {
    const draftRef = doc(db, 'privateDefenseSubmissions', id);
    const draftSnap = await getDoc(draftRef);

    if (!draftSnap.exists()) {
      return null;
    }

    return { id: draftSnap.id, ...draftSnap.data() };
  } catch (error) {
    console.error('Error obteniendo borrador:', error);
    throw error;
  }
};

export const getPrivateDefenseDraftsByPrivateDefenseId = async (privateDefenseId) => {
  try {
    const draftsRef = collection(db, 'privateDefenseSubmissions');
    const q = query(
      draftsRef,
      where('privateDefenseId', '==', privateDefenseId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error obteniendo borradores:', error);
    throw error;
  }
};

export const markDraftAsCorrected = async (draftId) => {
  try {
    const draftRef = doc(db, 'privateDefenseSubmissions', draftId);
    await updateDoc(draftRef, {
      corrected: true,
      correctedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error marcando borrador como revisado:', error);
    throw error;
  }
};

export const updatePrivateDefenseDraft = async (id, updateData) => {
  try {
    const draftRef = doc(db, 'privateDefenseSubmissions', id);
    await updateDoc(draftRef, {
      ...updateData,
      updatedAt: Timestamp.now(),
    });
    return { id, ...updateData };
  } catch (error) {
    console.error('Error actualizando borrador:', error);
    throw error;
  }
};
