// useUser.ts
import { useQuery } from '@tanstack/react-query';
import { userKeys } from '@/features/users/constants/user.constants';
import { getUserService } from '@/features/users/services/user.adapter';

export function useUser(userId: string | undefined) {
  return useQuery({
    queryKey: userKeys.detail(userId ?? ''),
    queryFn: () => getUserService().getUserById(userId!),
    enabled: Boolean(userId),
  });
}
