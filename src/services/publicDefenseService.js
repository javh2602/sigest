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

export const createPublicDefense = async (publicDefenseData) => {
  try {
    const publicDefensesRef = collection(db, 'publicDefenses');
    const docRef = await addDoc(publicDefensesRef, {
      ...publicDefenseData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return { id: docRef.id, ...publicDefenseData };
  } catch (error) {
    console.error('Error creando defensa pública:', error);
    throw error;
  }
};

export const getPublicDefenseById = async (id) => {
  try {
    const defenseRef = doc(db, 'publicDefenses', id);
    const defenseSnap = await getDoc(defenseRef);

    if (!defenseSnap.exists()) {
      return null;
    }

    return { id: defenseSnap.id, ...defenseSnap.data() };
  } catch (error) {
    console.error('Error obteniendo defensa pública:', error);
    throw error;
  }
};

export const getPublicDefenseByStudentId = async (studentId) => {
  try {
    const defensesRef = collection(db, 'publicDefenses');
    const q = query(defensesRef, where('studentId', '==', studentId));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return null;
    }

    const defenseDoc = querySnapshot.docs[0];
    return { id: defenseDoc.id, ...defenseDoc.data() };
  } catch (error) {
    console.error('Error obteniendo defensa pública por estudiante:', error);
    throw error;
  }
};

export const updatePublicDefense = async (id, updateData) => {
  try {
    const defenseRef = doc(db, 'publicDefenses', id);
    await updateDoc(defenseRef, {
      ...updateData,
      updatedAt: Timestamp.now(),
    });
    return { id, ...updateData };
  } catch (error) {
    console.error('Error actualizando defensa pública:', error);
    throw error;
  }
};

export const getAllPublicDefenses = async () => {
  try {
    const defensesRef = collection(db, 'publicDefenses');
    const q = query(defensesRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Error obteniendo defensas públicas:', error);
    throw error;
  }
};
