// Admin Management Store
export interface Admin {
  id: string;
  fullName: string;
  email: string;
  password: string;
  role: 'super-admin' | 'standard-admin';
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
}

const ADMINS_STORAGE_KEY = 'pitch_powerhouse_admins';
const MAX_ADMINS = 3;

// In-memory storage
let admins: Admin[] = [];

// Load from localStorage
const loadFromStorage = () => {
  try {
    const stored = localStorage.getItem(ADMINS_STORAGE_KEY);
    if (stored) {
      admins = JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading admins from localStorage:', error);
  }
};

// Save to localStorage
const saveToStorage = () => {
  try {
    localStorage.setItem(ADMINS_STORAGE_KEY, JSON.stringify(admins));
  } catch (error) {
    console.error('Error saving admins to localStorage:', error);
  }
};

// Initialize on module load
loadFromStorage();

export const adminStore = {
  // Get all admins
  getAllAdmins(): Admin[] {
    return [...admins];
  },

  // Get active admins count
  getActiveAdminsCount(): number {
    return admins.filter(a => a.isActive).length;
  },

  // Get remaining slots
  getRemainingSlots(): number {
    return MAX_ADMINS - this.getActiveAdminsCount();
  },

  // Check if can add more admins
  canAddMoreAdmins(): boolean {
    return this.getActiveAdminsCount() < MAX_ADMINS;
  },

  // Add new admin
  addAdmin(adminData: Omit<Admin, 'id' | 'createdAt'>): Admin | null {
    if (!this.canAddMoreAdmins()) {
      return null;
    }

    // Check if email already exists
    if (admins.some(a => a.email === adminData.email)) {
      return null;
    }

    const newAdmin: Admin = {
      ...adminData,
      id: `admin-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };

    admins.push(newAdmin);
    saveToStorage();
    return newAdmin;
  },

  // Update admin
  updateAdmin(id: string, updates: Partial<Omit<Admin, 'id' | 'createdAt'>>): Admin | null {
    const adminIndex = admins.findIndex(a => a.id === id);
    if (adminIndex === -1) {
      return null;
    }

    // If email is being changed, check for duplicates
    if (updates.email && updates.email !== admins[adminIndex].email) {
      if (admins.some(a => a.email === updates.email)) {
        return null;
      }
    }

    admins[adminIndex] = {
      ...admins[adminIndex],
      ...updates,
    };

    saveToStorage();
    return admins[adminIndex];
  },

  // Delete admin
  deleteAdmin(id: string): boolean {
    const adminIndex = admins.findIndex(a => a.id === id);
    if (adminIndex === -1) {
      return false;
    }

    admins.splice(adminIndex, 1);
    saveToStorage();
    return true;
  },

  // Get admin by email
  getAdminByEmail(email: string): Admin | undefined {
    return admins.find(a => a.email === email);
  },

  // Get admin by id
  getAdminById(id: string): Admin | undefined {
    return admins.find(a => a.id === id);
  },

  // Verify admin credentials
  verifyAdminCredentials(email: string, password: string): Admin | null {
    const admin = admins.find(a => a.email === email && a.password === password && a.isActive);
    return admin || null;
  },

  // Update last login
  updateLastLogin(id: string): void {
    const adminIndex = admins.findIndex(a => a.id === id);
    if (adminIndex !== -1) {
      admins[adminIndex].lastLogin = new Date().toISOString();
      saveToStorage();
    }
  },

  // Deactivate admin
  deactivateAdmin(id: string): boolean {
    const adminIndex = admins.findIndex(a => a.id === id);
    if (adminIndex === -1) {
      return false;
    }

    admins[adminIndex].isActive = false;
    saveToStorage();
    return true;
  },

  // Activate admin
  activateAdmin(id: string): boolean {
    const adminIndex = admins.findIndex(a => a.id === id);
    if (adminIndex === -1) {
      return false;
    }

    // Check if can activate (slots available)
    if (this.getActiveAdminsCount() >= MAX_ADMINS) {
      return false;
    }

    admins[adminIndex].isActive = true;
    saveToStorage();
    return true;
  },

  // Initialize sample admin for first time
  initializeSampleAdmin(): void {
    if (admins.length === 0) {
      const sampleAdmin: Admin = {
        id: 'admin-sample-001',
        fullName: 'Admin User',
        email: 'admin@example.com',
        password: 'Admin@123',
        role: 'super-admin',
        createdAt: new Date().toISOString(),
        isActive: true,
      };
      admins.push(sampleAdmin);
      saveToStorage();
    }
  },
};
