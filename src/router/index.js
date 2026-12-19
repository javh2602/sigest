import { createRouter, createWebHistory } from 'vue-router'
import { auth } from '@/firebase/config'
import { onAuthStateChanged } from 'firebase/auth'
import { usePermissions } from '@/composables/usePermissions'
import { getTopicByStudentId } from '@/composables/useTopics'

import Login from '@/views/Login.vue'
import ResetPassword from '@/views/ResetPassword.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import Dashboard from '@/views/Dashboard.vue'
import Users from '@/views/Users.vue'
import Profile from '@/views/Profile.vue'

import AdminSettings from '@/views/admin/Settings.vue'
import AdminReports from '@/views/admin/Reports.vue'

import SecretaryProjects from '../views/secretaria/SecretaryProjects.vue'

import Project from '../views/estudiante/Project.vue'
import History from '../views/estudiante/History.vue'
import Topic from '../views/estudiante/Topic.vue'
import TutorProjects from '@/views/tutor/TutorProjects.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresGuest: true }
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: ResetPassword,
    meta: { requiresGuest: true }
  },
  {
    path: '/',
    component: AdminLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: Dashboard
      },
      {
        path: 'users',
        name: 'Users',
        component: Users,
        meta: {
          requiresRole: ['Administrador', 'Secretaria']
        }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: Profile
      },
      {
        path: 'admin/settings',
        name: 'AdminSettings',
        component: AdminSettings,
        meta: {
          requiresRole: ['Administrador']
        }
      },
      {
        path: 'admin/reports',
        name: 'AdminReports',
        component: AdminReports,
        meta: {
          requiresRole: ['Administrador']
        }
      },
      {
        path: 'admin/forms',
        name: 'AdminForms',
        component: () => import('@/views/shared/FormsLinks.vue'),
        props: {
          title: 'Formularios',
          audiencesFilter: [],
          canManage: true,
        },
        meta: {
          requiresRole: ['Administrador']
        }
      },
      {
        path: 'secretary/topics',
        name: 'SecretaryTopics',
        component: () => import('@/views/directora/DirectoraTopics.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/forms',
        name: 'SecretaryForms',
        component: () => import('@/views/shared/FormsLinks.vue'),
        props: {
          title: 'Formularios',
          audiencesFilter: ['Secretaria'],
          canManage: false,
        },
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/topic/:id',
        name: 'SecretaryTopicDetails',
        component: () => import('@/views/directora/DirectoraTopicDetails.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/projects',
        name: 'SecretaryProjects',
        component: SecretaryProjects,
        meta: {
          requiresRole: ['Secretaria']
        }
      },


      {
        path: 'students/project',
        name: 'StudentProject',
        component: Project,
        meta: {
          requiresRole: ['Estudiante'],
          requiresTopicApproval: true
        }
      },
      {
        path: 'students/topic',
        name: 'StudentTopic',
        component: Topic,
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/profile',
        name: 'StudentProfile',
        component: () => import('@/views/estudiante/Profile.vue'),
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/revisions',
        name: 'StudentRevisions',
        component: History,
        meta: {
          requiresRole: ['Estudiante'],
          requiresTopicApproval: true
        }
      },
      {
        path: 'students/tribunals',
        name: 'StudentTribunals',
        component: () => import('@/views/estudiante/StudentTribunals.vue'),
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/perfil-daap',
        name: 'StudentPerfilDaap',
        component: () => import('@/views/estudiante/StudentDaap.vue'),
        props: { type: 'perfil' },
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/borrador',
        name: 'StudentBorrador',
        component: () => import('@/views/estudiante/Borrador.vue'),
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/borrador-tutor',
        name: 'StudentBorradorTutor',
        component: () => import('@/views/estudiante/BorradorTutor.vue'),
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/borrador-daap',
        name: 'StudentBorradorDaap',
        component: () => import('@/views/estudiante/StudentDaap.vue'),
        props: { type: 'borrador' },
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/private-defense',
        name: 'StudentPrivateDefense',
        component: () => import('@/views/estudiante/PrivateDefense.vue'),
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/public-defense',
        name: 'StudentPublicDefense',
        component: () => import('@/views/estudiante/PublicDefense.vue'),
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/defensa-publica-tutor',
        name: 'StudentDefensaPublicaTutor',
        component: () => import('@/views/estudiante/DefensaPublicaTutor.vue'),
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/defensa-publica-tribunal',
        name: 'StudentDefensaPublicaTribunal',
        component: () => import('@/views/estudiante/DefensaPublicaTribunal.vue'),
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/defensa-publica-daap',
        name: 'StudentDefensaPublicaDaap',
        component: () => import('@/views/estudiante/StudentDaap.vue'),
        props: { type: 'defensa_publica' },
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'students/rejected-topic/:id',
        name: 'StudentRejectedTopicDetails',
        component: () => import('@/views/estudiante/RejectedTopicDetails.vue'),
        meta: {
          requiresRole: ['Estudiante']
        }
      },
      {
        path: 'daap/perfil',
        name: 'DaapPerfilDocuments',
        component: () => import('@/views/daap/DaapDocuments.vue'),
        props: { type: 'perfil' },
        meta: {
          requiresRole: ['DAAP']
        }
      },
      {
        path: 'daap/borrador',
        name: 'DaapBorradorDocuments',
        component: () => import('@/views/daap/DaapDocuments.vue'),
        props: { type: 'borrador' },
        meta: {
          requiresRole: ['DAAP']
        }
      },
      {
        path: 'daap/defensa-publica',
        name: 'DaapDefensaPublicaDocuments',
        component: () => import('@/views/daap/DaapDocuments.vue'),
        props: { type: 'defensa_publica' },
        meta: {
          requiresRole: ['DAAP']
        }
      },
      {
        path: 'daap/:type/:id',
        name: 'DaapDocumentDetails',
        component: () => import('@/views/daap/DaapDocumentDetails.vue'),
        meta: {
          requiresRole: ['DAAP']
        }
      },
      {
        path: 'daap/forms',
        name: 'DaapForms',
        component: () => import('@/views/shared/FormsLinks.vue'),
        props: {
          title: 'Formularios',
          audiencesFilter: ['DAAP'],
          canManage: false,
        },
        meta: {
          requiresRole: ['DAAP']
        }
      },
      {
        path: 'tutor/projects',
        name: 'TutorProjects',
        component: TutorProjects,
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'tutor/project/:id',
        name: 'TutorProjectDetails',
        component: () => import('@/views/tutor/ProjectDetails.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'tutor/profiles',
        name: 'TutorProfiles',
        component: () => import('@/views/tutor/TutorProfiles.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'tutor/profile/:id',
        name: 'TutorProfileDetails',
        component: () => import('@/views/tutor/TutorProfileDetails.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'tutor/borrador-profiles',
        name: 'TutorBorradorProfiles',
        component: () => import('@/views/tutor/TutorBorradorProfiles.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'tutor/borrador/:id',
        name: 'TutorBorradorDetails',
        component: () => import('@/views/tutor/TutorBorradorDetails.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'tutor/defensa-publica-profiles',
        name: 'TutorDefensaPublicaProfiles',
        component: () => import('@/views/tutor/TutorDefensaPublicaProfiles.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'tutor/defensa-publica/:id',
        name: 'TutorDefensaPublicaDetails',
        component: () => import('@/views/tutor/TutorDefensaPublicaDetails.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/topics',
        name: 'DocenteTopics',
        component: () => import('@/views/docente/DocenteTopics.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/topic/:id',
        name: 'DocenteTopicDetails',
        component: () => import('@/views/docente/DocenteTopicDetails.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/profiles',
        name: 'DocenteProfiles',
        component: () => import('@/views/docente/DocenteUnifiedAssignments.vue'),
        props: { stage: 'perfil' },
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/borrador',
        name: 'DocenteBorradorAssignments',
        component: () => import('@/views/docente/DocenteUnifiedAssignments.vue'),
        props: { stage: 'borrador' },
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/defensa-publica',
        name: 'DocenteDefensaPublicaAssignments',
        component: () => import('@/views/docente/DocenteUnifiedAssignments.vue'),
        props: { stage: 'defensa_publica' },
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/forms',
        name: 'DocenteForms',
        component: () => import('@/views/shared/FormsLinks.vue'),
        props: {
          title: 'Formularios',
          audiencesFilter: ['Docente'],
          canManage: false,
        },
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/profile/:id',
        name: 'DocenteProfileDetails',
        component: () => import('@/views/tutor/TutorProfileDetails.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/tribunals',
        name: 'DocenteTribunals',
        component: () => import('@/views/docente/DocenteTribunals.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/tribunal/:id',
        name: 'DocenteProfileTribunalDetails',
        component: () => import('@/views/docente/DocenteProfileTribunalDetails.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/borrador-tribunals',
        name: 'DocenteBorradorTribunals',
        component: () => import('@/views/docente/DocenteBorradorTribunals.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/borrador-tribunal/:id',
        name: 'DocenteBorradorTribunalDetails',
        component: () => import('@/views/docente/DocenteBorradorTribunalDetails.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/defensa-publica-tribunals',
        name: 'DocenteDefensaPublicaTribunals',
        component: () => import('@/views/docente/DocenteDefensaPublicaTribunals.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'docente/defensa-publica-tribunal/:id',
        name: 'DocenteDefensaPublicaTribunalDetails',
        component: () => import('@/views/docente/DocenteDefensaPublicaTribunalDetails.vue'),
        meta: {
          requiresRole: ['Docente']
        }
      },
      {
        path: 'coordinator/topics',
        name: 'CoordinatorTopics',
        component: () => import('@/views/coordinadora/CoordinatorTopics.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/forms',
        name: 'CoordinatorForms',
        component: () => import('@/views/shared/FormsLinks.vue'),
        props: {
          title: 'Formularios',
          audiencesFilter: ['Coordinadora'],
          canManage: false,
        },
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/topic/:id',
        name: 'CoordinatorTopicDetails',
        component: () => import('@/views/coordinadora/CoordinatorTopicDetails.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'directora/topics',
        name: 'DirectoraTopics',
        component: () => import('@/views/directora/DirectoraTopics.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/forms',
        name: 'DirectoraForms',
        component: () => import('@/views/shared/FormsLinks.vue'),
        props: {
          title: 'Formularios',
          audiencesFilter: ['Directora'],
          canManage: false,
        },
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/topic/:id',
        name: 'DirectoraTopicDetails',
        component: () => import('@/views/directora/DirectoraTopicDetails.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'coordinator/profiles',
        name: 'CoordinatorProfiles',
        component: () => import('@/views/coordinadora/CoordinatorProfiles.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/profile/:id',
        name: 'CoordinatorProfileDetails',
        component: () => import('@/views/coordinadora/CoordinatorProfileDetails.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/tribunals',
        name: 'CoordinatorTribunals',
        component: () => import('@/views/secretaria/SecretaryTribunals.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/tribunal/:id',
        name: 'CoordinatorProfileTribunalDetails',
        component: () => import('@/views/secretaria/SecretaryProfileTribunalDetails.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/private-defenses',
        name: 'CoordinatorPrivateDefenses',
        component: () => import('@/views/secretaria/SecretaryPrivateDefenses.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/borrador-tutor',
        name: 'CoordinatorBorradorTutor',
        component: () => import('@/views/secretaria/SecretaryBorradorDefenses.vue'),
        props: { view: 'tutor' },
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/borrador-tribunal',
        name: 'CoordinatorBorradorTribunal',
        component: () => import('@/views/secretaria/SecretaryBorradorDefenses.vue'),
        props: { view: 'tribunal' },
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/private-defense/:id',
        name: 'CoordinatorPrivateDefenseDetails',
        component: () => import('@/views/secretaria/SecretaryPrivateDefenseDetails.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/public-defenses',
        name: 'CoordinatorPublicDefenses',
        component: () => import('@/views/secretaria/SecretaryPublicDefenses.vue'),
        props: { view: 'tutor' },
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/public-defenses-tutor',
        name: 'CoordinatorPublicDefensesTutor',
        component: () => import('@/views/secretaria/SecretaryPublicDefenses.vue'),
        props: { view: 'tutor' },
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/public-defenses-tribunal',
        name: 'CoordinatorPublicDefensesTribunal',
        component: () => import('@/views/secretaria/SecretaryPublicDefenses.vue'),
        props: { view: 'tribunal' },
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/public-defense/:id',
        name: 'CoordinatorPublicDefenseDetails',
        component: () => import('@/views/secretaria/SecretaryPublicDefenseDetails.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'coordinator/public-defense-tribunal/:id',
        name: 'CoordinatorPublicDefenseTribunalDetails',
        component: () => import('@/views/secretaria/SecretaryPublicDefenseDetails.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'directora/profiles',
        name: 'DirectoraProfiles',
        component: () => import('@/views/directora/DirectoraProfiles.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/profile/:id',
        name: 'DirectoraProfileDetails',
        component: () => import('@/views/directora/DirectoraProfileDetails.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/tribunals',
        name: 'DirectoraTribunals',
        component: () => import('@/views/directora/DirectoraTribunals.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/tribunal/:id',
        name: 'DirectoraProfileTribunalDetails',
        component: () => import('@/views/directora/DirectoraProfileTribunalDetails.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/private-defenses',
        name: 'DirectoraPrivateDefenses',
        component: () => import('@/views/secretaria/SecretaryPrivateDefenses.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/borrador-tutor',
        name: 'DirectoraBorradorTutor',
        component: () => import('@/views/secretaria/SecretaryBorradorDefenses.vue'),
        props: { view: 'tutor' },
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/borrador-tribunal',
        name: 'DirectoraBorradorTribunal',
        component: () => import('@/views/secretaria/SecretaryBorradorDefenses.vue'),
        props: { view: 'tribunal' },
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/private-defense/:id',
        name: 'DirectoraPrivateDefenseDetails',
        component: () => import('@/views/secretaria/SecretaryPrivateDefenseDetails.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/public-defenses',
        name: 'DirectoraPublicDefenses',
        component: () => import('@/views/secretaria/SecretaryPublicDefenses.vue'),
        props: { view: 'tutor' },
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/public-defenses-tutor',
        name: 'DirectoraPublicDefensesTutor',
        component: () => import('@/views/secretaria/SecretaryPublicDefenses.vue'),
        props: { view: 'tutor' },
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/public-defenses-tribunal',
        name: 'DirectoraPublicDefensesTribunal',
        component: () => import('@/views/secretaria/SecretaryPublicDefenses.vue'),
        props: { view: 'tribunal' },
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/public-defense/:id',
        name: 'DirectoraPublicDefenseDetails',
        component: () => import('@/views/secretaria/SecretaryPublicDefenseDetails.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/public-defense-tribunal/:id',
        name: 'DirectoraPublicDefenseTribunalDetails',
        component: () => import('@/views/secretaria/SecretaryPublicDefenseDetails.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'directora/teacher-workload',
        name: 'DirectoraDocenteStats',
        component: () => import('@/views/directora/DirectoraDocenteStats.vue'),
        meta: {
          requiresRole: ['Directora']
        }
      },
      {
        path: 'coordinator/teacher-workload',
        name: 'CoordinatorDocenteStats',
        component: () => import('@/views/coordinadora/CoordinatorDocenteStats.vue'),
        meta: {
          requiresRole: ['Coordinadora']
        }
      },
      {
        path: 'secretary/profiles',
        name: 'SecretaryProfiles',
        component: () => import('@/views/secretaria/SecretaryProfiles.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/profile/:id',
        name: 'SecretaryProfileDetails',
        component: () => import('@/views/secretaria/SecretaryProfileDetails.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/tribunals',
        name: 'SecretaryTribunals',
        component: () => import('@/views/secretaria/SecretaryTribunals.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/tribunal/:id',
        name: 'SecretaryProfileTribunalDetails',
        component: () => import('@/views/secretaria/SecretaryProfileTribunalDetails.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/private-defenses',
        name: 'SecretaryPrivateDefenses',
        component: () => import('@/views/secretaria/SecretaryPrivateDefenses.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/borrador-tutor',
        name: 'SecretaryBorradorTutor',
        component: () => import('@/views/secretaria/SecretaryBorradorDefenses.vue'),
        props: { view: 'tutor' },
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/borrador-tribunal',
        name: 'SecretaryBorradorTribunal',
        component: () => import('@/views/secretaria/SecretaryBorradorDefenses.vue'),
        props: { view: 'tribunal' },
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/private-defense/:id',
        name: 'SecretaryPrivateDefenseDetails',
        component: () => import('@/views/secretaria/SecretaryPrivateDefenseDetails.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/public-defenses',
        name: 'SecretaryPublicDefenses',
        component: () => import('@/views/secretaria/SecretaryPublicDefenses.vue'),
        props: { view: 'tutor' },
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/public-defenses-tutor',
        name: 'SecretaryPublicDefensesTutor',
        component: () => import('@/views/secretaria/SecretaryPublicDefenses.vue'),
        props: { view: 'tutor' },
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/public-defenses-tribunal',
        name: 'SecretaryPublicDefensesTribunal',
        component: () => import('@/views/secretaria/SecretaryPublicDefenses.vue'),
        props: { view: 'tribunal' },
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/public-defense/:id',
        name: 'SecretaryPublicDefenseDetails',
        component: () => import('@/views/secretaria/SecretaryPublicDefenseDetails.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/public-defense-tribunal/:id',
        name: 'SecretaryPublicDefenseTribunalDetails',
        component: () => import('@/views/secretaria/SecretaryPublicDefenseDetails.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'secretary/teacher-workload',
        name: 'SecretaryDocenteStats',
        component: () => import('@/views/secretaria/SecretaryDocenteStats.vue'),
        meta: {
          requiresRole: ['Secretaria']
        }
      },
      {
        path: 'pending-approvals',
        name: 'PendingApprovalsDashboard',
        component: () => import('@/views/shared/PendingApprovalsDashboard.vue'),
        meta: {
          requiresRole: ['Directora', 'Coordinadora', 'Secretaria']
        }
      },
      {
        path: 'tracking',
        name: 'Tracking',
        component: () => import('@/views/shared/Tracking.vue'),
        meta: {
          requiresRole: ['Directora', 'Coordinadora', 'Secretaria']
        }
      },
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

let isAuthReady = false
let currentUser = null

onAuthStateChanged(auth, (user) => {
  currentUser = user
  isAuthReady = true
})

router.beforeEach(async (to, from, next) => {
  if (!isAuthReady) {
    await new Promise(resolve => {
      const unsubscribe = onAuthStateChanged(auth, () => {
        unsubscribe()
        resolve()
      })
    })
  }

  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const requiresGuest = to.matched.some(record => record.meta.requiresGuest)
  const requiresRole = to.matched.find(record => record.meta.requiresRole)?.meta.requiresRole
  const requiresTopicApproval = to.matched.some(record => record.meta.requiresTopicApproval)

  if (requiresAuth && !currentUser) {
    next('/login')
  } else if (requiresGuest && currentUser) {
    next('/')
  } else if (requiresRole && currentUser) {
    const { canAccessRoute } = usePermissions()

    if (!canAccessRoute(to.path)) {
      console.warn(`Usuario sin permisos para acceder a ${to.path}`)
      next('/')
      return
    }

    if (requiresTopicApproval && requiresRole.includes('Estudiante')) {
      try {
        const studentId = sessionStorage.getItem('userId')
        if (studentId) {
          const topic = await getTopicByStudentId(studentId)

          if (!topic ||
            topic.asesorApproved !== 'approved' ||
            topic.directoraApproved !== 'approved') {
            console.warn('Tema no aprobado, redirigiendo a /students/topic')
            next('/students/topic')
            return
          }
        }
      } catch (error) {
        console.error('Error verificando aprobación de tema:', error)
        next('/students/topic')
        return
      }
    }

    next()
  } else {
    next()
  }
})

export default router
