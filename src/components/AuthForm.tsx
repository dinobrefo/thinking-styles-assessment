import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { User, UserRole, EducationLevel, OrganizationType } from '../types';
import { saveUser, findUserByEmail, generateId } from '../utils/storage';
import { Alert, AlertDescription } from './ui/alert';
import { AlertCircle, ArrowLeft } from 'lucide-react';

interface AuthFormProps {
  onLogin: (user: User) => void;
  onBack?: () => void;
}

export function AuthForm({ onLogin, onBack }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [school, setSchool] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>('JHS');
  const [age, setAge] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [organizationType, setOrganizationType] = useState<OrganizationType>('Corporate');
  const [position, setPosition] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      const user = findUserByEmail(email);
      if (user) {
        onLogin(user);
      } else {
        setError('User not found. Please register first.');
      }
    } else {
      const existingUser = findUserByEmail(email);
      if (existingUser) {
        setError('User already exists. Please login.');
        return;
      }

      const newUser: User = {
        id: generateId(),
        email,
        name,
        phone,
        school,
        role,
        educationLevel: role === 'student' ? educationLevel : undefined,
        age: role === 'student' && age ? parseInt(age) : undefined,
        students: (role === 'teacher' || role === 'parent') ? [] : undefined,
        organizationName: role === 'professional' ? organizationName : undefined,
        organizationType: role === 'professional' ? organizationType : undefined,
        position: role === 'professional' ? position : undefined,
        createdAt: new Date().toISOString(),
      };

      saveUser(newUser);
      onLogin(newUser);
    }
  };

  const handleDemoLogin = (demoRole: UserRole) => {
    const demoEmails = {
      student: 'student@demo.com',
      teacher: 'teacher@demo.com',
      parent: 'parent@demo.com',
      professional: 'professional@demo.com',
    };
    
    const user = findUserByEmail(demoEmails[demoRole]);
    console.log('Demo login attempt for role:', demoRole);
    console.log('Found user:', user);
    if (user) {
      onLogin(user);
    } else {
      setError(`Demo ${demoRole} account not found. Please refresh the page.`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="w-full max-w-md">
        {onBack && (
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        )}
        <Card className="w-full">
          <CardHeader className="space-y-1">
            <CardTitle className="text-center">Thinking Styles Assessment</CardTitle>
            <CardDescription className="text-center">
              {isLogin ? 'Login to your account' : 'Create a new account'}
            </CardDescription>
          </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {!isLogin && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+233 XX XXX XXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="school">School Name</Label>
                  <Input
                    id="school"
                    type="text"
                    placeholder="Name of your school"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">I am a...</Label>
                  <Select value={role} onValueChange={(val) => setRole(val as UserRole)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="teacher">Teacher</SelectItem>
                      <SelectItem value="parent">Parent</SelectItem>
                      <SelectItem value="professional">Professional/Organization</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {role === 'student' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="level">Education Level</Label>
                      <Select value={educationLevel} onValueChange={(val) => setEducationLevel(val as EducationLevel)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="JHS">JHS (Junior High School)</SelectItem>
                          <SelectItem value="SHS">SHS (Senior High School)</SelectItem>
                          <SelectItem value="Tertiary">Tertiary</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="age">Age</Label>
                      <Input
                        id="age"
                        type="number"
                        placeholder="Your age"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        min="10"
                        max="30"
                      />
                    </div>
                  </>
                )}

                {role === 'professional' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="organizationName">Organization Name</Label>
                      <Input
                        id="organizationName"
                        type="text"
                        placeholder="Your organization"
                        value={organizationName}
                        onChange={(e) => setOrganizationName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="organizationType">Organization Type</Label>
                      <Select value={organizationType} onValueChange={(val) => setOrganizationType(val as OrganizationType)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Corporate">Corporate</SelectItem>
                          <SelectItem value="NGO">NGO</SelectItem>
                          <SelectItem value="Government">Government</SelectItem>
                          <SelectItem value="Startup">Startup</SelectItem>
                          <SelectItem value="Educational Institution">Educational Institution</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="position">Position/Role</Label>
                      <Input
                        id="position"
                        type="text"
                        placeholder="Your position"
                        value={position}
                        onChange={(e) => setPosition(e.target.value)}
                        required
                      />
                    </div>
                  </>
                )}
              </>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full">
              {isLogin ? 'Login' : 'Register'}
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => setIsLogin(!isLogin)}
            >
              {isLogin ? 'Need an account? Register' : 'Have an account? Login'}
            </Button>
          </form>

          <div className="mt-6 space-y-2">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">
                  Or try demo accounts
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" onClick={() => handleDemoLogin('student')}>
                Student
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDemoLogin('teacher')}>
                Teacher
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDemoLogin('parent')}>
                Parent
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDemoLogin('professional')}>
                Professional
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
