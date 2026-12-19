import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { unref } from 'vue'
import {
  getStudentsWithoutProject,
  getUsersByRole,
  fetchUserByUid,
  fetchUsers,
  fetchUsersByRole,
  createUser,
  updateUser,
  activateUser,
  deactivateUser,
  getUserById
} from '@/services/userService'

export { getStudentsWithoutProject, getUsersByRole, getUserById }

export const useUserByUid = (uid) => {
  return useQuery({
    queryKey: ['user', uid],
    queryFn: () => fetchUserByUid(uid),
    enabled: !!uid,
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  })
}

export const useUsers = (page = 1, searchTerm = '', pageSize = 10) => {
  return useQuery({
    queryKey: ['users', { page, searchTerm, pageSize }],
    queryFn: () => {
      const currentPage = unref(page)
      const currentSearchTerm = unref(searchTerm)
      const currentPageSize = unref(pageSize)

      return fetchUsers(currentPage, currentSearchTerm, currentPageSize)
    },
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  })
}

export const useUsersByRole = (roles = [], page = 1, searchTerm = '', pageSize = 10) => {
  return useQuery({
    queryKey: ['users', 'byRole', { roles, page, searchTerm, pageSize }],
    queryFn: () => {
      const currentRoles = unref(roles)
      const currentPage = unref(page)
      const currentSearchTerm = unref(searchTerm)
      const currentPageSize = unref(pageSize)

      return fetchUsersByRole(currentRoles, currentPage, currentSearchTerm, currentPageSize)
    },
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  })
}

export const useCreateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createUser,
    onSuccess: (newUser) => {
      queryClient.invalidateQueries({ queryKey: ['users'] })

      queryClient.setQueriesData(['users'], (oldData) => {
        if (oldData?.users) {
          return {
            ...oldData,
            users: [newUser, ...oldData.users].slice(0, oldData.pagination.pageSize),
            pagination: {
              ...oldData.pagination,
              totalUsers: oldData.pagination.totalUsers + 1
            }
          }
        }
        return oldData
      })
    },
    onError: (error) => {
      console.error('Error creating user:', error)
      let errorMessage = 'Error al crear usuario'

      if (error.code) {
        switch (error.code) {
          case 'auth/email-already-in-use':
            errorMessage = 'El email ya está registrado en el sistema'
            break
          case 'auth/weak-password':
            errorMessage = 'La contraseña es muy débil'
            break
          case 'auth/invalid-email':
            errorMessage = 'El email no es válido'
            break
          case 'permission-denied':
            errorMessage = 'No tienes permisos para crear usuarios'
            break
          default:
            errorMessage = error.message || 'Error desconocido'
        }
      }

      throw new Error(errorMessage)
    }
  })
}

export const useUpdateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateUser,
    onSuccess: (updatedUser) => {
      queryClient.setQueriesData(['users'], (oldData) => {
        if (oldData?.users) {
          const updatedUsers = oldData.users.map(user =>
            user.id === updatedUser.id ? { ...user, ...updatedUser } : user
          )
          return {
            ...oldData,
            users: updatedUsers
          }
        }
        return oldData
      })
    },
    onError: (error) => {
      console.error('Error updating user:', error)
      throw new Error('Error al actualizar usuario: ' + error.message)
    }
  })
}

export const useActivateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: activateUser,
    onSuccess: (data) => {
      queryClient.setQueriesData(['users'], (oldData) => {
        if (oldData?.users) {
          const updatedUsers = oldData.users.map(user =>
            user.id === data.id ? { ...user, active: true, updatedAt: new Date() } : user
          )
          return {
            ...oldData,
            users: updatedUsers
          }
        }
        return oldData
      })
    },
    onError: (error) => {
      console.error('Error activating user:', error)
      throw new Error('Error al activar usuario: ' + error.message)
    }
  })
}

export const useDeactivateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deactivateUser,
    onSuccess: (data) => {
      queryClient.setQueriesData(['users'], (oldData) => {
        if (oldData?.users) {
          const updatedUsers = oldData.users.map(user =>
            user.id === data.id ? { ...user, active: false, updatedAt: new Date() } : user
          )
          return {
            ...oldData,
            users: updatedUsers
          }
        }
        return oldData
      })
    },
    onError: (error) => {
      console.error('Error deactivating user:', error)
      throw new Error('Error al desactivar usuario: ' + error.message)
    }
  })
}



