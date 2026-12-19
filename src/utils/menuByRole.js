export default (navigateTo, getTopicApprovalStatus, getTutorAssignmentStatus, getTribunalsAssignmentStatus, getPrivateDefenseStatus, getPublicDefenseStatus, getPrivateDefenseAfterBorradorStatus, getBorradorTutorApprovalStatus, getDefensaPublicaTutorApprovalStatus, getDefensaPublicaDaapStatus) => {
  return {
    Administrador: [
      {
        label: 'Dashboard',
        icon: 'pi pi-chart-bar',
        command: () => navigateTo('/'),
      },
      {
        label: 'Usuarios',
        icon: 'pi pi-users',
        command: () => navigateTo('/users'),
      },
      {
        label: 'Formularios',
        icon: 'pi pi-file',
        command: () => navigateTo('/admin/forms'),
      },
    ],
    Secretaria: [
      {
        label: 'Dashboard',
        icon: 'pi pi-chart-bar',
        command: () => navigateTo('/'),
      },
      {
        label: 'Temas',
        icon: 'pi pi-lightbulb',
        command: () => navigateTo('/secretary/topics'),
      },
      {
        label: 'Perfil',
        icon: 'pi pi-book',
        items: [
          {
            label: 'Tutor',
            icon: 'pi pi-user',
            command: () => navigateTo('/secretary/profiles'),
          },
          {
            label: 'Tribunal',
            icon: 'pi pi-users',
            command: () => navigateTo('/secretary/tribunals'),
          },
        ],
      },
      {
        label: 'Borrador',
        icon: 'pi pi-file-edit',
        items: [
          {
            label: 'Tutor',
            icon: 'pi pi-user',
            command: () => navigateTo('/secretary/borrador-tutor'),
          },
          {
            label: 'Tribunal',
            icon: 'pi pi-users',
            command: () => navigateTo('/secretary/borrador-tribunal'),
          },
        ],
      },
      {
        label: 'Defensa Privada',
        icon: 'pi pi-shield',
        command: () => navigateTo('/secretary/private-defenses'),
      },
      {
        label: 'Defensa Pública',
        icon: 'pi pi-users',
        items: [
          {
            label: 'Tutor',
            icon: 'pi pi-user',
            command: () => navigateTo('/secretary/public-defenses-tutor'),
          },
          {
            label: 'Tribunal',
            icon: 'pi pi-users',
            command: () => navigateTo('/secretary/public-defenses-tribunal'),
          },
        ],
      },
      {
        label: 'Carga Docente',
        icon: 'pi pi-chart-line',
        command: () => navigateTo('/secretary/teacher-workload'),
      },
      {
        label: 'Seguimientos',
        icon: 'pi pi-list',
        command: () => navigateTo('/tracking'),
      },
      {
        label: 'Usuarios',
        icon: 'pi pi-users',
        command: () => navigateTo('/users'),
      },
      {
        label: 'Formularios',
        icon: 'pi pi-file',
        command: () => navigateTo('/secretary/forms'),
      },
    ],
    Estudiante: [
      {
        label: 'Dashboard',
        icon: 'pi pi-chart-bar',
        command: () => navigateTo('/'),
      },
      {
        label: 'Tema',
        icon: 'pi pi-lightbulb',
        command: () => navigateTo('/students/topic'),
      },
      {
        label: 'Perfil',
        icon: 'pi pi-book',
        items: [
          {
            label: 'Perfil-Tutor',
            icon: 'pi pi-user',
            command: () => navigateTo('/students/profile'),
          },
          {
            label: 'Perfil-Tribunal',
            icon: 'pi pi-users',
            command: () => {
              const hasTribunals = getTribunalsAssignmentStatus?.() || false;
              if (hasTribunals) {
                navigateTo('/students/tribunals');
              }
            },
            disabled: () => !(getTribunalsAssignmentStatus?.() || false)
          },
          {
            label: 'Perfil-DAAP',
            icon: 'pi pi-file-word',
            command: () => navigateTo('/students/perfil-daap'),
            disabled: () => !(getPrivateDefenseStatus?.() || false)
          },
        ],
        disabled: () => {
          const isApproved = getTopicApprovalStatus?.() || false;
          const hasTutor = getTutorAssignmentStatus?.() || false;
          return !(isApproved && hasTutor);
        }
      },
      {
        label: 'Borrador',
        icon: 'pi pi-file-edit',
        items: [
          {
            label: 'Borrador-Tutor',
            icon: 'pi pi-user',
            command: () => {
              const status = getPrivateDefenseStatus?.() || false;
              if (status) {
                navigateTo('/students/borrador-tutor');
              }
            },
            disabled: () => {
              const status = getPrivateDefenseStatus?.() || false;
              return !status;
            }
          },
          {
            label: 'Borrador-Tribunal',
            icon: 'pi pi-users',
            command: () => {
              const status = getBorradorTutorApprovalStatus?.() || false;
              if (status) {
                navigateTo('/students/borrador');
              }
            },
            disabled: () => {
              const status = getBorradorTutorApprovalStatus?.() || false;
              return !status;
            }
          },
          {
            label: 'Borrador-DAAP',
            icon: 'pi pi-file-word',
            command: () => navigateTo('/students/borrador-daap'),
            disabled: () => {
              const status = getPrivateDefenseAfterBorradorStatus?.() || false;
              return !status;
            }
          },
        ],
        disabled: () => {
          const status = getPrivateDefenseStatus?.() || false;
          return !status;
        }
      },
      {
        label: 'Defensa Privada',
        icon: 'pi pi-shield',
        command: () => {
          console.log('Defensa Privada clicked, status:', getPrivateDefenseAfterBorradorStatus?.());
          navigateTo('/students/private-defense');
        },
        disabled: () => {
          const status = getPrivateDefenseAfterBorradorStatus?.() || false;
          console.log('Defensa Privada disabled check:', status);
          return !status;
        }
      },
      {
        label: 'Defensa Pública',
        icon: 'pi pi-users',
        items: [
          {
            label: 'Def. Pública-Tutor',
            icon: 'pi pi-user',
            command: () => {
              const status = getPublicDefenseStatus?.() || false;
              if (status) {
                navigateTo('/students/defensa-publica-tutor');
              }
            },
            disabled: () => {
              const status = getPublicDefenseStatus?.() || false;
              return !status;
            }
          },
          {
            label: 'Def. Pública-Tribunal',
            icon: 'pi pi-users',
            command: () => {
              const status = getDefensaPublicaTutorApprovalStatus?.() || false;
              if (status) {
                navigateTo('/students/defensa-publica-tribunal');
              }
            },
            disabled: () => {
              const status = getDefensaPublicaTutorApprovalStatus?.() || false;
              return !status;
            }
          },
          {
            label: 'Def. Pública-DAAP',
            icon: 'pi pi-file-word',
            command: () => navigateTo('/students/defensa-publica-daap'),
            disabled: () => {
              const status = getDefensaPublicaDaapStatus?.() || false;
              return !status;
            }
          },
        ],
        disabled: () => {
          const status = getPublicDefenseStatus?.() || false;
          return !status;
        }
      },

    ],
    Docente: [
      {
        label: 'Dashboard',
        icon: 'pi pi-chart-bar',
        command: () => navigateTo('/'),
      },
      {
        label: 'Temas',
        icon: 'pi pi-lightbulb',
        command: () => navigateTo('/docente/topics'),
      },
      {
        label: 'Perfil',
        icon: 'pi pi-book',
        command: () => navigateTo('/docente/profiles'),
      },
      {
        label: 'Borrador',
        icon: 'pi pi-file-edit',
        command: () => navigateTo('/docente/borrador'),
      },
      {
        label: 'Defensa Pública',
        icon: 'pi pi-users',
        command: () => navigateTo('/docente/defensa-publica'),
      },
      {
        label: 'Formularios',
        icon: 'pi pi-file',
        command: () => navigateTo('/docente/forms'),
      },
    ],
    DAAP: [
      {
        label: 'Dashboard',
        icon: 'pi pi-chart-bar',
        command: () => navigateTo('/'),
      },
      {
        label: 'Perfil',
        icon: 'pi pi-book',
        command: () => navigateTo('/daap/perfil'),
      },
      {
        label: 'Borrador',
        icon: 'pi pi-file-edit',
        command: () => navigateTo('/daap/borrador'),
      },
      {
        label: 'Defensa Pública',
        icon: 'pi pi-users',
        command: () => navigateTo('/daap/defensa-publica'),
      },
      {
        label: 'Formularios',
        icon: 'pi pi-file',
        command: () => navigateTo('/daap/forms'),
      },
    ],
    Coordinadora: [
      {
        label: 'Dashboard',
        icon: 'pi pi-chart-bar',
        command: () => navigateTo('/'),
      },
      {
        label: 'Temas',
        icon: 'pi pi-lightbulb',
        command: () => navigateTo('/coordinator/topics'),
      },
      {
        label: 'Perfil',
        icon: 'pi pi-book',
        items: [
          {
            label: 'Tutor',
            icon: 'pi pi-user',
            command: () => navigateTo('/coordinator/profiles'),
          },
          {
            label: 'Tribunal',
            icon: 'pi pi-users',
            command: () => navigateTo('/coordinator/tribunals'),
          },
        ],
      },
      {
        label: 'Borrador',
        icon: 'pi pi-file-edit',
        items: [
          {
            label: 'Tutor',
            icon: 'pi pi-user',
            command: () => navigateTo('/coordinator/borrador-tutor'),
          },
          {
            label: 'Tribunal',
            icon: 'pi pi-users',
            command: () => navigateTo('/coordinator/borrador-tribunal'),
          },
        ],
      },
      {
        label: 'Defensa Privada',
        icon: 'pi pi-shield',
        command: () => navigateTo('/coordinator/private-defenses'),
      },
      {
        label: 'Defensa Pública',
        icon: 'pi pi-users',
        items: [
          {
            label: 'Tutor',
            icon: 'pi pi-user',
            command: () => navigateTo('/coordinator/public-defenses-tutor'),
          },
          {
            label: 'Tribunal',
            icon: 'pi pi-users',
            command: () => navigateTo('/coordinator/public-defenses-tribunal'),
          },
        ],
      },
      {
        label: 'Carga Docente',
        icon: 'pi pi-chart-line',
        command: () => navigateTo('/coordinator/teacher-workload'),
      },
      {
        label: 'Seguimientos',
        icon: 'pi pi-list',
        command: () => navigateTo('/tracking'),
      },
      {
        label: 'Formularios',
        icon: 'pi pi-file',
        command: () => navigateTo('/coordinator/forms'),
      },
    ],
    Directora: [
      {
        label: 'Dashboard',
        icon: 'pi pi-chart-bar',
        command: () => navigateTo('/'),
      },
      {
        label: 'Temas',
        icon: 'pi pi-lightbulb',
        command: () => navigateTo('/directora/topics'),
      },
      {
        label: 'Perfil',
        icon: 'pi pi-book',
        items: [
          {
            label: 'Tutor',
            icon: 'pi pi-user',
            command: () => navigateTo('/directora/profiles'),
          },
          {
            label: 'Tribunal',
            icon: 'pi pi-users',
            command: () => navigateTo('/directora/tribunals'),
          },
        ],
      },
      {
        label: 'Borrador',
        icon: 'pi pi-file-edit',
        items: [
          {
            label: 'Tutor',
            icon: 'pi pi-user',
            command: () => navigateTo('/directora/borrador-tutor'),
          },
          {
            label: 'Tribunal',
            icon: 'pi pi-users',
            command: () => navigateTo('/directora/borrador-tribunal'),
          },
        ],
      },
      {
        label: 'Defensa Privada',
        icon: 'pi pi-shield',
        command: () => navigateTo('/directora/private-defenses'),
      },
      {
        label: 'Defensa Pública',
        icon: 'pi pi-users',
        items: [
          {
            label: 'Tutor',
            icon: 'pi pi-user',
            command: () => navigateTo('/directora/public-defenses-tutor'),
          },
          {
            label: 'Tribunal',
            icon: 'pi pi-users',
            command: () => navigateTo('/directora/public-defenses-tribunal'),
          },
        ],
      },
      {
        label: 'Carga Docente',
        icon: 'pi pi-chart-line',
        command: () => navigateTo('/directora/teacher-workload'),
      },
      {
        label: 'Seguimientos',
        icon: 'pi pi-list',
        command: () => navigateTo('/tracking'),
      },
      {
        label: 'Formularios',
        icon: 'pi pi-file',
        command: () => navigateTo('/directora/forms'),
      },
    ],
  };
}
