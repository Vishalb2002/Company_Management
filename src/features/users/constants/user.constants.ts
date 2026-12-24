export const USER_ROUTES = {
  list: '/dashboard/users',
  create: '/dashboard/users/new',
  details: (userId: string) => `/dashboard/users/${userId}`,
  edit: (userId: string) => `/dashboard/users/${userId}/edit`,
} as const;

export const USER_ENDPOINTS = {
  users: '/users',
  userById: (userId: string) => `/users/${userId}`,
  role: (userId: string) => `/users/${userId}/role`,
  permissions: (userId: string) => `/users/${userId}/permissions`,
  companyAccess: (userId: string) => `/users/${userId}/company-access`,
  status: (userId: string) => `/users/${userId}/status`,
} as const;

export const USER_STORAGE_KEY = 'ca_prototype_staff_users_v1';

export const userKeys = {
  all: ['users'] as const,
  list: (filters?: Record<string, unknown>) => [...userKeys.all, 'list', filters ?? {}] as const,
  detail: (userId: string) => [...userKeys.all, 'detail', userId] as const,
};
