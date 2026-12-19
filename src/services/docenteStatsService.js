import { db } from '@/firebase/config';
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
} from 'firebase/firestore';

export const getDocentesWithStats = async () => {
  try {
    const usersRef = collection(db, 'users');
    const docentesQuery = query(
      usersRef,
      where('role', '==', 'Docente'),
      orderBy('fullName', 'asc')
    );
    const docentesSnapshot = await getDocs(docentesQuery);

    const statsPromises = docentesSnapshot.docs.map(async (docenteDoc) => {
      const docente = { id: docenteDoc.id, ...docenteDoc.data() };

      const topicsRef = collection(db, 'topics');
      const profilesRef = collection(db, 'profiles');
      const tribunalesRef = collection(db, 'profileTribunals');

      const topicsQuery = query(
        topicsRef,
        where('asesorId', '==', docente.id)
      );

      const profilesQuery = query(
        profilesRef,
        where('tutorId', '==', docente.id)
      );

      const tribunales1Query = query(
        tribunalesRef,
        where('tribunal1Id', '==', docente.id)
      );
      const tribunales2Query = query(
        tribunalesRef,
        where('tribunal2Id', '==', docente.id)
      );

      const [
        topicsSnapshot,
        profilesSnapshot,
        tribunales1Snapshot,
        tribunales2Snapshot
      ] = await Promise.all([
        getDocs(topicsQuery),
        getDocs(profilesQuery),
        getDocs(tribunales1Query),
        getDocs(tribunales2Query)
      ]);

      const validTopics = topicsSnapshot.docs
        .map((doc) => doc.data())
        .filter((data) => data.directoraApproved !== 'rejected');

      const temasConcluidos = validTopics.filter(
        (data) => data.asesorApproved === 'approved'
      ).length;

      const temasEnCurso = validTopics.filter(
        (data) => !data.asesorApproved || data.asesorApproved === 'pending'
      ).length;

      const temasTotal = temasEnCurso + temasConcluidos;

      const perfilesTotal = profilesSnapshot.size;
      const perfilesConcluidos = profilesSnapshot.docs.filter(
        (doc) => doc.data().tutorApproved === 'approved'
      ).length;
      const perfilesEnCurso = perfilesTotal - perfilesConcluidos;

      const tribunales1Concluidos = tribunales1Snapshot.docs.filter(
        (doc) => doc.data().tribunal1Approved === 'approved'
      ).length;
      const tribunales1EnCurso = tribunales1Snapshot.size - tribunales1Concluidos;

      const tribunales2Concluidos = tribunales2Snapshot.docs.filter(
        (doc) => doc.data().tribunal2Approved === 'approved'
      ).length;
      const tribunales2EnCurso = tribunales2Snapshot.size - tribunales2Concluidos;

      const tribunalesTotal = tribunales1Snapshot.size + tribunales2Snapshot.size;
      const tribunalesConcluidos = tribunales1Concluidos + tribunales2Concluidos;
      const tribunalesEnCurso = tribunales1EnCurso + tribunales2EnCurso;

      return {
        id: docente.id,
        fullName: docente.fullName || 'Sin nombre',
        email: docente.email || '',
        especialidad: docente.specialty || 'Sin especialidad',
        temasTotal,
        temasEnCurso,
        temasConcluidos,
        perfilesTotal,
        perfilesEnCurso,
        perfilesConcluidos,
        tribunalesTotal,
        tribunalesEnCurso,
        tribunalesConcluidos,
      };
    });

    const docentesStats = await Promise.all(statsPromises);

    return docentesStats;
  } catch (error) {
    console.error('Error al obtener estadísticas de docentes:', error);
    throw error;
  }
};
