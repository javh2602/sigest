import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/firebase/config';

const FORM_LINKS_COLLECTION = 'formLinks';

export const FORM_AUDIENCE_OPTIONS = [
  'Docente',
  'DAAP',
  'Secretaria',
  'Coordinadora',
  'Directora',
];

const normalizeAudiences = (audiences = []) => {
  return Array.from(new Set(audiences)).filter((audience) =>
    FORM_AUDIENCE_OPTIONS.includes(audience)
  );
};

export const DEFAULT_FORM_LINKS_2026 = [
  {
    title: 'FORMS 1 - APROBACION DE TEMA (2026)',
    description: 'Formulario 1 Aprobacion de Tema (Tutor)',
    url: 'https://univalleedu.sharepoint.com/:l:/s/SEGUIMIENTOAMODALIDADESDETITULACIN2/JACYYa9Srmu1TpDSB6csgSiMAUISFOZOWdjXI_iGqaswkQM?nav=NGM3NmE5NzYtYWVmMC00MWUyLTg1ZGYtYmNiMzU4ZjYxMjc1',
    audiences: ['Docente'],
  },
  {
    title: 'FORMULARIO 2 - TUT/TRIB/DAAP (2026)',
    description: 'Formulario 2 Aprobacion de Perfil (Tutor Tribunal DAAP)',
    url: 'https://univalleedu.sharepoint.com/:l:/s/SEGUIMIENTOAMODALIDADESDETITULACIN2/JABAIS1U6-XmT45v-1LZyy4yASn5E5Csp0GcI46yDuhwqYM?nav=YjI4NjU4YzAtYzEyNy00OWM4LWE1ZTgtZmY3ZDAzYzgyZTYz&isSPOFile=1&xsdata=MDV8MDJ8fGJiODY0ODJjODVkZjQxMzEyYjdiMDhkZTk1NjhjNzNlfDc3Y2FiMzZjNzZiMjQ4YzM5YzU0Y2I5ZTRlZTA5YjcyfDB8MHw2MzkxMTI0NzQzODUwNzgzNzN8VW5rbm93bnxWR1ZoYlhOVFpXTjFjbWwwZVZObGNuWnBZMlY4ZXlKRFFTSTZJbFJsWVcxelgwRlVVRk5sY25acFkyVmZVMUJQVEU5R0lpd2lWaUk2SWpBdU1DNHdNREF3SWl3aVVDSTZJbGRwYmpNeUlpd2lRVTRpT2lKUGRHaGxjaUlzSWxkVUlqb3hNWDA9fDF8TDJOb1lYUnpMekU1T2pCaFl6VXdOekl5TFdVNE5UY3ROREl6WkMxaU5EQTNMVE0xTTJFME5qWXhOell3TTE4MU5UUXdNVGsyWkMxa1ptWTBMVFF5WkRrdE9URmxaQzAxWlRJM1ptTTBORGsyT1RoQWRXNXhMbWRpYkM1emNHRmpaWE12YldWemMyRm5aWE12TVRjM05UWTFNRFl6Tnpjek5nPT18OWQ1ZTg4MTQ4YWFiNDlmNWJiY2UwOGRlOTU2OGM3M2R8MWI1NWUxZTBkMzQ4NGIyNzgyY2JmZWVhMGQ5MGI5NmM%3D&sdata=LytuOHhLa0tQeXpzaFhsVHc0Ly9KeEVQREczdE8wT1dJYlRlRFd6V2xYTT0%3D&ovuser=77cab36c-76b2-48c3-9c54-cb9e4ee09b72%2Cvhj0028513%40est.univalle.edu',
    audiences: ['Docente', 'DAAP'],
  },
  {
    title: 'FORMULARIO 3 - TUT/TRIB/DAAP (2026)',
    description: 'Formulario 3 Aprobacion de Borrador (Tutor Tribunal DAAP)',
    url: 'https://univalleedu.sharepoint.com/:l:/s/SEGUIMIENTOAMODALIDADESDETITULACIN2/JAB7lh9Ok8nxQ6MdvXEnWU28AUPjRUYSUdMUtlLJkl9H6oo?nav=NTEzY2M4ZWQtZjhjNC00NzY3LWIzNWYtNmUzMDU3ODFiYThl&isSPOFile=1&xsdata=MDV8MDJ8fDgzYjVkNGRhNDJkODQ5YzIwYTAwMDhkZTk1NjhiNGY5fDc3Y2FiMzZjNzZiMjQ4YzM5YzU0Y2I5ZTRlZTA5YjcyfDB8MHw2MzkxMTI0NzQwNzg1NDY0MzJ8VW5rbm93bnxWR1ZoYlhOVFpXTjFjbWwwZVZObGNuWnBZMlY4ZXlKRFFTSTZJbFJsWVcxelgwRlVVRk5sY25acFkyVmZVMUJQVEU5R0lpd2lWaUk2SWpBdU1DNHdNREF3SWl3aVVDSTZJbGRwYmpNeUlpd2lRVTRpT2lKUGRHaGxjaUlzSWxkVUlqb3hNWDA9fDF8TDJOb1lYUnpMekU1T2pCaFl6VXdOekl5TFdVNE5UY3ROREl6WkMxaU5EQTNMVE0xTTJFME5qWXhOell3TTE4MU5UUXdNVGsyWkMxa1ptWTBMVFF5WkRrdE9URmxaQzAxWlRJM1ptTTBORGsyT1RoQWRXNXhMbWRpYkM1emNHRmpaWE12YldWemMyRm5aWE12TVRjM05UWTFNRFl3TmpFMk13PT18YWIzZjQyMTYxNTYwNGQ3ZGVlZjQwOGRlOTU2OGI0Zjd8MDEwZWUyYWY2MmI3NDQ4NTlmZTk0Njc5NjFkZGY5Njc%3D&sdata=LzhSbjJTcS9OQ2p3RnhFcEdsaGptM05TVVVyUnRWUmJkV0ZWTVpLVUVacz0%3D&ovuser=77cab36c-76b2-48c3-9c54-cb9e4ee09b72%2Cvhj0028513%40est.univalle.edu',
    audiences: ['Docente', 'DAAP'],
  },
  {
    title: 'FORMULARIO 4 - TUT/TRIB/DAAP (2026)',
    description: 'Formulario 4 Aprobacion de Documento Final (Tutor DAAP)',
    url: 'https://univalleedu.sharepoint.com/:l:/s/SEGUIMIENTOAMODALIDADESDETITULACIN2/JADZNO1Ej8s5Sa3NqU9lSysDART5k4EP6Hi55j-9MaJOZ7c?nav=MjUyNGJiNGUtNjM2Mi00NjM3LTg4NDEtMTIyNDU3MGM3OGQ2&isSPOFile=1&xsdata=MDV8MDJ8fGIzYmJhNDA2ZjE5ZDRhN2FhYTQ0MDhkZTk1NjhiYTVkfDc3Y2FiMzZjNzZiMjQ4YzM5YzU0Y2I5ZTRlZTA5YjcyfDB8MHw2MzkxMTI0NzQxNjkwMjcxNDB8VW5rbm93bnxWR1ZoYlhOVFpXTjFjbWwwZVZObGNuWnBZMlY4ZXlKRFFTSTZJbFJsWVcxelgwRlVVRk5sY25acFkyVmZVMUJQVEU5R0lpd2lWaUk2SWpBdU1DNHdNREF3SWl3aVVDSTZJbGRwYmpNeUlpd2lRVTRpT2lKUGRHaGxjaUlzSWxkVUlqb3hNWDA9fDF8TDJOb1lYUnpMekU1T2pCaFl6VXdOekl5TFdVNE5UY3ROREl6WkMxaU5EQTNMVE0xTTJFME5qWXhOell3TTE4MU5UUXdNVGsyWkMxa1ptWTBMVFF5WkRrdE9URmxaQzAxWlRJM1ptTTBORGsyT1RoQWRXNXhMbWRpYkM1emNHRmpaWE12YldWemMyRm5aWE12TVRjM05UWTFNRFl4TlRVek1nPT18MGJlNGY3NDIzMTBhNDI0NzQ3ZTMwOGRlOTU2OGJhNWJ8ZDE0NGUyNmVjMjYwNDQ4Mjg2MTU0MmU2NmMzODAyNmM%3D&sdata=M01QeTB2aWlKVng5L2FuRHhLQzcxZTFzemp1c3o4akx6YzBPb2k3Q3d4dz0%3D&ovuser=77cab36c-76b2-48c3-9c54-cb9e4ee09b72%2Cvhj0028513%40est.univalle.edu',
    audiences: ['Docente', 'DAAP'],
  },
];

const collectionRef = () => collection(db, FORM_LINKS_COLLECTION);

export const fetchFormLinks = async () => {
  const snapshot = await getDocs(collectionRef());
  const items = snapshot.docs.map((itemDoc) => ({
    id: itemDoc.id,
    ...itemDoc.data(),
  }));

  return items.sort((a, b) => {
    const aDate = a.createdAt?.seconds || 0;
    const bDate = b.createdAt?.seconds || 0;
    return bDate - aDate;
  });
};

export const createFormLink = async (formData) => {
  const payload = {
    title: formData.title?.trim(),
    description: formData.description?.trim() || '',
    url: formData.url?.trim(),
    audiences: normalizeAudiences(formData.audiences),
    active: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collectionRef(), payload);
  return { id: docRef.id, ...payload };
};

export const updateFormLink = async ({ id, ...formData }) => {
  const payload = {
    title: formData.title?.trim(),
    description: formData.description?.trim() || '',
    url: formData.url?.trim(),
    audiences: normalizeAudiences(formData.audiences),
    updatedAt: serverTimestamp(),
  };

  await updateDoc(doc(db, FORM_LINKS_COLLECTION, id), payload);
  return { id, ...payload };
};

export const deleteFormLink = async (id) => {
  await deleteDoc(doc(db, FORM_LINKS_COLLECTION, id));
  return id;
};

export const seedDefaultFormLinks = async () => {
  const snapshot = await getDocs(collectionRef());
  if (!snapshot.empty) return { created: 0, skipped: true };

  await Promise.all(
    DEFAULT_FORM_LINKS_2026.map((item) =>
      addDoc(collectionRef(), {
        ...item,
        audiences: normalizeAudiences(item.audiences),
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    )
  );

  return { created: DEFAULT_FORM_LINKS_2026.length, skipped: false };
};
