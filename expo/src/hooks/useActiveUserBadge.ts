import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppRole } from '@/store/roleStore';

const ROLE_LABELS: Record<string, string> = {
  super_admin: 'Super Admin',
  property_manager: 'PM',
  owner: 'Owner',
  tenant: 'Tenant',
  staff: 'Staff',
  collection: 'Collection',
};

/**
 * Returns the active signed-in user's display name and role label
 * from AsyncStorage (`@whatslandlord_user`) with roleStore fallback.
 */
export function useActiveUserBadge() {
  const [role] = useAppRole();
  const roleLabel = ROLE_LABELS[role] || 'User';
  const [displayName, setDisplayName] = useState<string>(roleLabel);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem('@whatslandlord_user')
      .then((raw) => {
        if (!mounted) return;
        if (raw) {
          const parsed = JSON.parse(raw);
          const name = String(parsed?.fullName || parsed?.name || '').trim();
          if (name) {
            setDisplayName(name);
            return;
          }
        }
        setDisplayName(roleLabel);
      })
      .catch(() => {
        if (mounted) setDisplayName(roleLabel);
      });
    return () => {
      mounted = false;
    };
  }, [roleLabel]);

  return { displayName, roleLabel };
}
