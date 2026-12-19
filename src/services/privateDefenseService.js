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

export const createPrivateDefense = async (privateDefenseData) => {
  try {
    const privateDefensesRef = collection(db, 'privateDefenses');
    const docRef = await addDoc(privateDefensesRef, {
      ...privateDefenseData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return { id: docRef.id, ...privateDefenseData };
  } catch (error) {
    console.error('Error creando defensa privada:', error);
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

export const getPrivateDefenseByStudentId = async (studentId) => {
  try {
    const defensesRef = collection(db, 'privateDefenses');
    const q = query(defensesRef, where('studentId', '==', studentId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    const defenseDoc = querySnapshot.docs[0];
    return { id: defenseDoc.id, ...defenseDoc.data() };
  } catch (error) {
    console.error('Error obteniendo defensa privada por estudiante:', error);
    throw error;
  }
};

export const updatePrivateDefense = async (id, updateData) => {
  try {
    const defenseRef = doc(db, 'privateDefenses', id);
    await updateDoc(defenseRef, {
      ...updateData,
      updatedAt: Timestamp.now(),
    });
    return { id, ...updateData };
  } catch (error) {
    console.error('Error actualizando defensa privada:', error);
    throw error;
  }
};

export const getAllPrivateDefenses = async () => {
  try {
    const defensesRef = collection(db, 'privateDefenses');
    const q = query(defensesRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error obteniendo defensas privadas:', error);
    throw error;
  }
};
