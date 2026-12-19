import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/firebase/config';

export const getPendingPrivateDefenses = async () => {
  try {
    const defensesRef = collection(db, 'privateDefenses');
    const q = query(
      defensesRef,
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error obteniendo defensas privadas pendientes:', error);
    throw error;
  }
};

export const getDefendedPrivateDefenses = async () => {
  try {
    const defensesRef = collection(db, 'privateDefenses');
    const q = query(
      defensesRef,
      where('status', '==', 'defended'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error obteniendo defensas privadas defendidas:', error);
    throw error;
  }
};

export const getPrivateDefenseById = async (id) => {
  try {
    const defenseRef = doc(db, 'privateDefenses', id);
    const defenseSnap = await getDoc(defenseRef);

    if (!defenseSnap.exists()) {
      return null;
    }

    return { id: defenseSnap.id, ...defenseSnap.data() };
  } catch (error) {
    console.error('Error obteniendo defensa privada:', error);
    throw error;
  }
};

export const uploadActaDefensa = async (privateDefenseId, actaUrl) => {
  try {
    const defenseRef = doc(db, 'privateDefenses', privateDefenseId);
    await updateDoc(defenseRef, {
      actaDefensaPrivadaUrl: actaUrl,
      status: 'defended',
      defendedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return { id: privateDefenseId, actaDefensaPrivadaUrl: actaUrl, status: 'defended' };
  } catch (error) {
    console.error('Error subiendo acta de defensa privada:', error);
    throw error;
  }
};

export const searchPendingDefenses = async (searchTerm) => {
  try {
    const defensesRef = collection(db, 'privateDefenses');
    const q = query(
      defensesRef,
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);

    const allDefenses = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const searchLower = searchTerm.toLowerCase();
    return allDefenses.filter(
      (defense) =>
        defense.fullName?.toLowerCase().includes(searchLower) ||
        defense.career?.toLowerCase().includes(searchLower) ||
        defense.topicTitle?.toLowerCase().includes(searchLower)
    );
  } catch (error) {
    console.error('Error buscando defensas privadas pendientes:', error);
    throw error;
  }
};

export const searchDefendedDefenses = async (searchTerm) => {
  try {
    const defensesRef = collection(db, 'privateDefenses');
    const q = query(
      defensesRef,
      where('status', '==', 'defended'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);

    const allDefenses = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    const searchLower = searchTerm.toLowerCase();
    return allDefenses.filter(
      (defense) =>
        defense.fullName?.toLowerCase().includes(searchLower) ||
        defense.career?.toLowerCase().includes(searchLower) ||
        defense.topicTitle?.toLowerCase().includes(searchLower)
    );
  } catch (error) {
    console.error('Error buscando defensas privadas defendidas:', error);
    throw error;
  }
};
