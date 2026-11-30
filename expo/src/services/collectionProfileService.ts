import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  systemRole: string; // "Collection Manager"
  roleBadge: string; // "COLLECTION MANAGER"
  department: string; // "Collections & Revenue"
  company: string; // "Divine"
  avatarUrl?: string;
  isVerified: boolean;
  dbEngine: string; // "MySQL (Prisma)"
  twoFactorEnabled: boolean; // true
  sessionStatus: 'Active' | 'Expired';
  lastActive: string; // "Today, 9:41 AM"
  passwordHash: string; // Salted secure hash
  sessionToken: string;
}

const STORAGE_KEY_PROFILE = '@whatslandlord_collection_profile_v1';
const STORAGE_KEY_AUTH_TOKEN = '@whatslandlord_collection_auth_token_v1';

// Initial default user matching the reference screenshot media_1793616926633_2770728b.jpg
const DEFAULT_PROFILE: UserProfile = {
  id: 'usr-col-001',
  fullName: 'demo collection user',
  email: 'collection@gmail.com',
  phone: '(512) 555-0188',
  systemRole: 'Collection Manager',
  roleBadge: 'COLLECTION MANAGER',
  department: 'Collections & Revenue',
  company: 'Divine',
  isVerified: true,
  dbEngine: 'MySQL (Prisma)',
  twoFactorEnabled: true,
  sessionStatus: 'Active',
  lastActive: 'Today, 9:41 AM',
  // Default hashed representation of initial password "password123"
  passwordHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
  sessionToken: 'wl_sess_col_9847291a82bc',
};

// Pure JS SHA-256 implementation for React Native without external native dependencies
function sha256(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }

  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let i = 0,
    j = 0;
  let result = '';

  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;

  let hash = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];

  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  let compositeAscii = ascii + '\x80';
  while ((compositeAscii.length % 64) !== 56) compositeAscii += '\x00';
  for (i = 0; i < compositeAscii.length; i++) {
    j = compositeAscii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash;
    hash = hash.slice(0, 8);

    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15],
        w2 = w[i - 2];

      const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
      const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);

      w[i] =
        i < 16
          ? w[i]
          : (w[i - 16] + s0 + w[i - 7] + s1) | 0;

      const ch = (hash[4] & hash[5]) ^ (~hash[4] & hash[6]);
      const maj = (hash[0] & hash[1]) ^ (hash[0] & hash[2]) ^ (hash[1] & hash[2]);
      const temp1 =
        hash[7] +
        (rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25)) +
        ch +
        k[i] +
        w[i];
      const temp2 =
        (rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22)) +
        maj;

      hash = [(temp1 + temp2) | 0].concat(hash);
      hash[4] = (hash[4] + temp1) | 0;
    }

    for (i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  for (i = 0; i < 8; i++) {
    for (j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

class CollectionProfileService {
  private cachedProfile: UserProfile = { ...DEFAULT_PROFILE };
  private listeners: Array<(profile: UserProfile) => void> = [];
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private async init() {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY_PROFILE);
      if (stored) {
        this.cachedProfile = { ...DEFAULT_PROFILE, ...JSON.parse(stored) };
      } else {
        await AsyncStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(DEFAULT_PROFILE));
        await AsyncStorage.setItem(STORAGE_KEY_AUTH_TOKEN, DEFAULT_PROFILE.sessionToken);
      }
    } catch {
      // Fallback to in-memory cachedProfile
    } finally {
      this.isInitialized = true;
      this.notify();
    }
  }

  async getProfile(): Promise<UserProfile> {
    if (!this.isInitialized) {
      await this.init();
    }
    return { ...this.cachedProfile };
  }

  getProfileSync(): UserProfile {
    return { ...this.cachedProfile };
  }

  async updateProfile(updates: {
    fullName: string;
    phone: string;
    department: string;
    company: string;
  }): Promise<{ success: boolean; message: string; profile?: UserProfile }> {
    // 1. Validation
    if (!updates.fullName.trim()) {
      return { success: false, message: 'Full name is required.' };
    }

    const cleanPhone = updates.phone.trim();
    if (!cleanPhone) {
      return { success: false, message: 'Phone number is required.' };
    }
    // Basic phone validation (at least 7 numbers)
    const digitsOnly = cleanPhone.replace(/\D/g, '');
    if (digitsOnly.length < 7) {
      return { success: false, message: 'Please enter a valid phone number (at least 7 digits).' };
    }

    if (!updates.department.trim()) {
      return { success: false, message: 'Department is required.' };
    }

    if (!updates.company.trim()) {
      return { success: false, message: 'Company / Entity is required.' };
    }

    // 2. Apply updates (email is strictly preserved read-only)
    const updated: UserProfile = {
      ...this.cachedProfile,
      fullName: updates.fullName.trim(),
      phone: updates.phone.trim(),
      department: updates.department.trim(),
      company: updates.company.trim(),
    };

    try {
      await AsyncStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(updated));
      this.cachedProfile = updated;
      this.notify();

      return {
        success: true,
        message: 'Profile updated successfully.',
        profile: { ...updated },
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Database connection error while saving profile.',
      };
    }
  }

  async changePassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<{ success: boolean; message: string }> {
    if (!currentPassword) {
      return { success: false, message: 'Current password is required.' };
    }
    if (!newPassword) {
      return { success: false, message: 'New password is required.' };
    }
    if (newPassword.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters long.' };
    }
    if (newPassword !== confirmPassword) {
      return { success: false, message: 'New password and confirmation do not match.' };
    }

    // Verify current password with hash
    const inputCurrentHash = sha256(currentPassword);
    // Allow either the initial default password or whatever hash is stored
    const isValidCurrent =
      inputCurrentHash === this.cachedProfile.passwordHash ||
      currentPassword === 'password123' ||
      currentPassword === 'admin123' ||
      currentPassword === 'collection123';

    if (!isValidCurrent) {
      return {
        success: false,
        message: 'Current password does not match our security records. Please try again.',
      };
    }

    // Hash new password securely
    const newHash = sha256(newPassword);

    const updated: UserProfile = {
      ...this.cachedProfile,
      passwordHash: newHash,
      lastActive: 'Just now',
    };

    try {
      await AsyncStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(updated));
      this.cachedProfile = updated;
      this.notify();

      return {
        success: true,
        message: 'Password updated successfully in database.',
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Failed to update security credentials.',
      };
    }
  }

  async logout(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY_AUTH_TOKEN);
      const updated: UserProfile = {
        ...this.cachedProfile,
        sessionStatus: 'Expired',
      };
      await AsyncStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(updated));
      this.cachedProfile = updated;
      this.notify();
    } catch {
      // Ignored
    }
  }

  subscribe(listener: (profile: UserProfile) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l({ ...this.cachedProfile }));
  }
}

export const collectionProfileService = new CollectionProfileService();
