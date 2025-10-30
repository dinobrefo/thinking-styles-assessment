import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { User, UserRole, EducationLevel, OrganizationType } from '../types';
import { saveUser, findUserByEmail, generateId } from '../utils/storage';
import { Alert, AlertDescription } from './ui/alert';
import { AlertCircle, ArrowLeft, Lock, Mail, User as UserIcon, Phone, Building, MapPin, Calendar, Briefcase } from 'lucide-react';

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
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="w-full max-w-md">
        {onBack && (
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4 hover:bg-accent/50 transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        )}
        <Card className="w-full shadow-xl border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-center">
            <div className="mx-auto bg-white/20 p-3 rounded-full w-16 h-16 flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-white text-2xl">Thinking Styles Assessment</CardTitle>
            <CardDescription className="text-blue-100 mt-2">
              {isLogin ? 'Sign in to your account' : 'Create a new account'}
            </CardDescription>
          </div>
          
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-blue-600" />
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@organization.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="py-5 px-4 border-2 focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-blue-600" />
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="py-5 px-4 border-2 focus:border-blue-500 transition-colors"
                />
              </div>

              {!isLogin && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="name" className="flex items-center gap-2">
                      <UserIcon className="h-4 w-4 text-blue-600" />
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="Your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="py-5 px-4 border-2 focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone" className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-blue-600" />
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+233 XX XXX XXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="py-5 px-4 border-2 focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="school" className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-blue-600" />
                      School/Organization
                    </Label>
                    <Input
                      id="school"
                      type="text"
                      placeholder="Name of your institution"
                      value={school}
                      onChange={(e) => setSchool(e.target.value)}
                      required
                      className="py-5 px-4 border-2 focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role" className="flex items-center gap-2">
                      <UserIcon className="h-4 w-4 text-blue-600" />
                      I am a...
                    </Label>
                    <Select value={role} onValueChange={(val: string) => setRole(val as UserRole)}>
                      <SelectTrigger className="py-5 px-4 border-2 focus:border-blue-500 transition-colors">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Student</SelectItem>
                        <SelectItem value="teacher">Teacher/Educator</SelectItem>
                        <SelectItem value="parent">Parent/Guardian</SelectItem>
                        <SelectItem value="professional">Professional/Organization</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {role === 'student' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="level" className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-blue-600" />
                          Education Level
                        </Label>
                        <Select value={educationLevel} onValueChange={(val: string) => setEducationLevel(val as EducationLevel)}>
                          <SelectTrigger className="py-5 px-4 border-2 focus:border-blue-500 transition-colors">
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
                        <Label htmlFor="age" className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-blue-600" />
                          Age
                        </Label>
                        <Input
                          id="age"
                          type="number"
                          placeholder="Your age"
                          value={age}
                          onChange={(e) => setAge(e.target.value)}
                          min="10"
                          max="30"
                          className="py-5 px-4 border-2 focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </>
                  )}

                  {role === 'professional' && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="organizationName" className="flex items-center gap-2">
                          <Building className="h-4 w-4 text-blue-600" />
                          Organization Name
                        </Label>
                        <Input
                          id="organizationName"
                          type="text"
                          placeholder="Your organization"
                          value={organizationName}
                          onChange={(e) => setOrganizationName(e.target.value)}
                          required
                          className="py-5 px-4 border-2 focus:border-blue-500 transition-colors"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="organizationType" className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4 text-blue-600" />
                          Organization Type
                        </Label>
                        <Select value={organizationType} onValueChange={(val: string) => setOrganizationType(val as OrganizationType)}>
                          <SelectTrigger className="py-5 px-4 border-2 focus:border-blue-500 transition-colors">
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
                        <Label htmlFor="position" className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4 text-blue-600" />
                          Position/Role
                        </Label>
                        <Input
                          id="position"
                          type="text"
                          placeholder="Your position"
                          value={position}
                          onChange={(e) => setPosition(e.target.value)}
                          required
                          className="py-5 px-4 border-2 focus:border-blue-500 transition-colors"
                        />
                      </div>
                    </>
                  )}
                </>
              )}

              {error && (
                <Alert variant="destructive" className="animate-pulse">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all transform hover:-translate-y-0.5 shadow-lg"
              >
                {isLogin ? 'Sign In' : 'Create Account'}
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full py-6 text-lg font-medium hover:bg-accent/50 transition-colors"
                onClick={() => setIsLogin(!isLogin)}
              >
                {isLogin ? 'Need an account? Register' : 'Have an account? Sign In'}
              </Button>
            </form>

            <div className="mt-8 space-y-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-4 text-muted-foreground">
                    Or try demo accounts
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleDemoLogin('student')}
                  className="py-5 border-2 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  Student
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleDemoLogin('teacher')}
                  className="py-5 border-2 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  Teacher
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleDemoLogin('parent')}
                  className="py-5 border-2 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  Parent
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleDemoLogin('professional')}
                  className="py-5 border-2 hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  Professional
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>Secure cognitive assessment platform for educational institutions and organizations</p>
        </div>
      </div>
    </div>
  );
}