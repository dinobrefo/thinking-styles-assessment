import { User, Assessment, Reflection, AssessmentProgress } from '../types';

const STORAGE_KEYS = {
  CURRENT_USER: 'ts_current_user',
  USERS: 'ts_users',
  ASSESSMENTS: 'ts_assessments',
  REFLECTIONS: 'ts_reflections',
  ASSESSMENT_PROGRESS: 'ts_assessment_progress',
};

// User management
export function saveCurrentUser(user: User | null) {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
}

export function getCurrentUser(): User | null {
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
}

export function getAllUsers(): User[] {
  const data = localStorage.getItem(STORAGE_KEYS.USERS);
  return data ? JSON.parse(data) : [];
}

export function saveUser(user: User) {
  const users = getAllUsers();
  const index = users.findIndex(u => u.id === user.id);
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export function findUserByEmail(email: string): User | undefined {
  const users = getAllUsers();
  return users.find(u => u.email === email);
}

// Assessment management
export function getAllAssessments(): Assessment[] {
  const data = localStorage.getItem(STORAGE_KEYS.ASSESSMENTS);
  return data ? JSON.parse(data) : [];
}

export function saveAssessment(assessment: Assessment) {
  const assessments = getAllAssessments();
  assessments.push(assessment);
  localStorage.setItem(STORAGE_KEYS.ASSESSMENTS, JSON.stringify(assessments));
}

export function getUserAssessments(userId: string): Assessment[] {
  const assessments = getAllAssessments();
  return assessments.filter(a => a.userId === userId);
}

export function getAssessmentById(id: string): Assessment | undefined {
  const assessments = getAllAssessments();
  return assessments.find(a => a.id === id);
}

// Reflection management
export function getAllReflections(): Reflection[] {
  const data = localStorage.getItem(STORAGE_KEYS.REFLECTIONS);
  return data ? JSON.parse(data) : [];
}

export function saveReflection(reflection: Reflection) {
  const reflections = getAllReflections();
  reflections.push(reflection);
  localStorage.setItem(STORAGE_KEYS.REFLECTIONS, JSON.stringify(reflections));
}

export function getUserReflections(userId: string): Reflection[] {
  const reflections = getAllReflections();
  return reflections.filter(r => r.userId === userId);
}

export function getReflectionsByAssessment(assessmentId: string): Reflection[] {
  const reflections = getAllReflections();
  return reflections.filter(r => r.assessmentId === assessmentId);
}

// Assessment progress management
export function saveAssessmentProgress(progress: AssessmentProgress) {
  const key = `${STORAGE_KEYS.ASSESSMENT_PROGRESS}_${progress.userId}_${progress.assessmentType}_${progress.isOrganizational}`;
  try {
    const serialized = JSON.stringify(progress);
    localStorage.setItem(key, serialized);
    console.log('Saved progress to localStorage with key:', key);
    
    // Verify it was saved
    const verification = localStorage.getItem(key);
    if (!verification) {
      console.error('Failed to verify saved progress!');
    }
  } catch (error) {
    console.error('Error saving progress to localStorage:', error);
    throw error;
  }
}

export function getAssessmentProgress(
  userId: string, 
  assessmentType: 'kolb' | 'sternberg' | 'dual-process',
  isOrganizational: boolean
): AssessmentProgress | null {
  const key = `${STORAGE_KEYS.ASSESSMENT_PROGRESS}_${userId}_${assessmentType}_${isOrganizational}`;
  try {
    const data = localStorage.getItem(key);
    console.log('Getting progress from localStorage with key:', key, 'found:', !!data);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error reading progress from localStorage:', error);
    return null;
  }
}

export function clearAssessmentProgress(
  userId: string, 
  assessmentType: 'kolb' | 'sternberg' | 'dual-process',
  isOrganizational: boolean
) {
  const key = `${STORAGE_KEYS.ASSESSMENT_PROGRESS}_${userId}_${assessmentType}_${isOrganizational}`;
  localStorage.removeItem(key);
}

// Helper to generate unique IDs
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Initialize demo data
export function initializeDemoData() {
  const users = getAllUsers();
  
  // Create demo users
  const demoUsers: User[] = [
    {
      id: 'demo-student-1',
      email: 'student@demo.com',
      name: 'Kofi Mensah',
      phone: '+233 24 123 4567',
      school: 'Accra Academy',
      role: 'student',
      educationLevel: 'SHS',
      age: 16,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-teacher-1',
      email: 'teacher@demo.com',
      name: 'Mrs. Ama Owusu',
      phone: '+233 20 987 6543',
      school: 'Accra Academy',
      role: 'teacher',
      students: ['demo-student-1'],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-parent-1',
      email: 'parent@demo.com',
      name: 'Mr. Kwame Mensah',
      phone: '+233 27 555 1234',
      school: 'Accra Academy',
      role: 'parent',
      students: ['demo-student-1'],
      createdAt: new Date().toISOString(),
    },
    {
      id: 'demo-professional-1',
      email: 'professional@demo.com',
      name: 'Dr. Yaw Boateng',
      phone: '+233 26 789 4321',
      school: 'Ghana Tech Hub',
      role: 'professional',
      organizationName: 'Ghana Tech Hub',
      organizationType: 'Startup',
      position: 'Chief Learning Officer',
      createdAt: new Date().toISOString(),
    },
  ];
  
  // Always ensure demo users exist, updating them if necessary
  demoUsers.forEach(demoUser => {
    const existingUser = users.find(u => u.email === demoUser.email);
    if (!existingUser) {
      saveUser(demoUser);
      console.log('Created demo user:', demoUser.email);
    } else if (existingUser.role === 'professional' && !existingUser.organizationName) {
      // Fix professional user if missing required fields
      saveUser({ ...existingUser, ...demoUser });
      console.log('Updated demo professional user');
    }
  });
}
