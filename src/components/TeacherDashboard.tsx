import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { User, Assessment } from '../types';
import { getAllUsers, getAllAssessments } from '../utils/storage';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line } from 'recharts';
import { Users, LogOut, TrendingUp, BookOpen, User as UserIcon, Lightbulb } from 'lucide-react';
import { FrameworkInfo } from './FrameworkInfo';

interface TeacherDashboardProps {
  user: User;
  onLogout: () => void;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function TeacherDashboard({ user, onLogout }: TeacherDashboardProps) {
  const [students, setStudents] = useState<User[]>([]);
  const [classStats, setClassStats] = useState<any>(null);
  const [studentAssessments, setStudentAssessments] = useState<Map<string, Assessment[]>>(new Map());

  useEffect(() => {
    loadClassData();
  }, [user.id]);

  const loadClassData = () => {
    const allUsers = getAllUsers();
    const allAssessments = getAllAssessments();
    
    // For demo, show all students
    const studentUsers = allUsers.filter(u => u.role === 'student');
    setStudents(studentUsers);

    // Create a map of student assessments
    const assessmentsMap = new Map<string, Assessment[]>();
    studentUsers.forEach(student => {
      const studentAssessments = allAssessments.filter(a => a.userId === student.id);
      assessmentsMap.set(student.id, studentAssessments);
    });
    setStudentAssessments(assessmentsMap);

    // Calculate statistics
    const kolbDistribution: Record<string, number> = {};
    const sternbergDistribution: Record<string, number> = {};
    const levelDistribution: Record<string, number> = {};

    studentUsers.forEach(student => {
      const studentAssessments = allAssessments.filter(a => a.userId === student.id);
      
      const latestKolb = studentAssessments.filter(a => a.type === 'kolb').sort((a, b) => 
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      )[0];
      
      if (latestKolb?.score.kolb) {
        const style = latestKolb.score.kolb.style;
        kolbDistribution[style] = (kolbDistribution[style] || 0) + 1;
      }

      const latestSternberg = studentAssessments.filter(a => a.type === 'sternberg').sort((a, b) => 
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      )[0];
      
      if (latestSternberg?.score.sternberg) {
        const style = latestSternberg.score.sternberg.style;
        sternbergDistribution[style] = (sternbergDistribution[style] || 0) + 1;
      }

      if (student.educationLevel) {
        levelDistribution[student.educationLevel] = (levelDistribution[student.educationLevel] || 0) + 1;
      }
    });

    setClassStats({
      kolbDistribution: Object.entries(kolbDistribution).map(([name, value]) => ({ name, value })),
      sternbergDistribution: Object.entries(sternbergDistribution).map(([name, value]) => ({ name, value })),
      levelDistribution: Object.entries(levelDistribution).map(([name, value]) => ({ name, value })),
      totalStudents: studentUsers.length,
      assessmentsCompleted: allAssessments.filter(a => 
        studentUsers.some(s => s.id === a.userId)
      ).length,
    });
  };

  const getLatestAssessment = (studentId: string, type: 'kolb' | 'sternberg' | 'dual-process') => {
    const assessments = studentAssessments.get(studentId) || [];
    return assessments.filter(a => a.type === type).sort((a, b) => 
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    )[0];
  };

  const getStudentRecommendations = (student: User) => {
    const kolbAssessment = getLatestAssessment(student.id, 'kolb');
    const sternbergAssessment = getLatestAssessment(student.id, 'sternberg');
    const dualProcessAssessment = getLatestAssessment(student.id, 'dual-process');

    const recommendations: string[] = [];

    if (kolbAssessment?.score.kolb) {
      const style = kolbAssessment.score.kolb.style;
      switch (style) {
        case 'Diverging':
          recommendations.push('Encourage group work and collaborative learning activities');
          recommendations.push('Provide opportunities for creative expression and brainstorming');
          recommendations.push('Use visual aids and real-world examples in lessons');
          break;
        case 'Assimilating':
          recommendations.push('Offer structured lectures and theoretical frameworks');
          recommendations.push('Provide reading materials and research opportunities');
          recommendations.push('Encourage systematic note-taking and organization');
          break;
        case 'Converging':
          recommendations.push('Include hands-on experiments and practical applications');
          recommendations.push('Provide technical problems and case studies');
          recommendations.push('Encourage hypothesis testing and problem-solving');
          break;
        case 'Accommodating':
          recommendations.push('Use active learning techniques and simulations');
          recommendations.push('Provide opportunities for trial-and-error learning');
          recommendations.push('Encourage field trips and experiential learning');
          break;
      }
    }

    if (sternbergAssessment?.score.sternberg) {
      const style = sternbergAssessment.score.sternberg.style;
      switch (style) {
        case 'Analytical':
          recommendations.push('Challenge with logic puzzles and critical thinking exercises');
          recommendations.push('Provide data analysis and research projects');
          recommendations.push('Encourage step-by-step problem solving approaches');
          break;
        case 'Creative':
          recommendations.push('Offer open-ended projects and innovation challenges');
          recommendations.push('Encourage alternative solutions and "what if" scenarios');
          recommendations.push('Provide opportunities for artistic and imaginative expression');
          break;
        case 'Practical':
          recommendations.push('Connect learning to real-world applications');
          recommendations.push('Use examples from students\' lives and interests');
          recommendations.push('Encourage hands-on projects and skill-building activities');
          break;
      }
    }

    if (dualProcessAssessment?.score.dualProcess) {
      const style = dualProcessAssessment.score.dualProcess.style;
      if (style === 'Intuitive') {
        recommendations.push('Help develop systematic checking and review processes');
        recommendations.push('Encourage detailed planning before action');
      } else if (style === 'Reflective') {
        recommendations.push('Provide opportunities for quick decision-making practice');
        recommendations.push('Encourage trusting initial instincts for simple decisions');
      } else {
        recommendations.push('Continue balancing thoughtful analysis with timely action');
        recommendations.push('Help recognize when to use each decision-making approach');
      }
    }

    return recommendations;
  };

  const getStudentProgressData = (studentId: string) => {
    const assessments = studentAssessments.get(studentId) || [];
    const kolbAssessments = assessments.filter(a => a.type === 'kolb').sort((a, b) => 
      new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
    );

    return kolbAssessments.map(a => ({
      date: new Date(a.completedAt).toLocaleDateString(),
      CE: a.score.kolb?.scores.CE || 0,
      RO: a.score.kolb?.scores.RO || 0,
      AC: a.score.kolb?.scores.AC || 0,
      AE: a.score.kolb?.scores.AE || 0,
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl">Teacher Dashboard</h1>
            <p className="text-sm text-muted-foreground">
              Welcome, {user.name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FrameworkInfo userRole="teacher" />
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 space-y-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Class Overview</TabsTrigger>
            {students.map(student => (
              <TabsTrigger key={student.id} value={student.id}>
                <UserIcon className="mr-2 h-4 w-4" />
                {student.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Total Students</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl">{classStats?.totalStudents || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Assessments Completed</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl">{classStats?.assessmentsCompleted || 0}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Completion Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl">
                    {classStats?.totalStudents > 0 
                      ? Math.round((classStats.assessmentsCompleted / (classStats.totalStudents * 3)) * 100)
                      : 0}%
                  </div>
                </CardContent>
              </Card>
            </div>

            {classStats && (
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Kolb Learning Styles Distribution</CardTitle>
                    <CardDescription>
                      How your students prefer to learn
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {classStats.kolbDistribution.length > 0 ? (
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={classStats.kolbDistribution}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {classStats.kolbDistribution.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No assessment data available yet
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Sternberg Thinking Styles</CardTitle>
                    <CardDescription>
                      Student thinking style preferences
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {classStats.sternbergDistribution.length > 0 ? (
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={classStats.sternbergDistribution}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="value" fill="#3b82f6" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No assessment data available yet
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Students by Education Level</CardTitle>
                    <CardDescription>
                      Distribution across JHS, SHS, and Tertiary
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {classStats.levelDistribution.length > 0 ? (
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={classStats.levelDistribution}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, value }) => `${name}: ${value}`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {classStats.levelDistribution.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No student data available
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Teaching Recommendations</CardTitle>
                    <CardDescription>
                      Based on your class distribution
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <h4 className="mb-2">Diverse Learning Styles</h4>
                        <p className="text-sm">
                          Your class shows diverse learning preferences. Consider using varied teaching methods:
                          group discussions, hands-on activities, theoretical frameworks, and practical applications.
                        </p>
                      </div>
                      <div className="p-4 bg-green-50 rounded-lg">
                        <h4 className="mb-2">Differentiated Instruction</h4>
                        <p className="text-sm">
                          Create learning stations that cater to different thinking styles. Rotate students through
                          analytical, creative, and practical activities.
                        </p>
                      </div>
                      <div className="p-4 bg-amber-50 rounded-lg">
                        <h4 className="mb-2">Ghana Education Context</h4>
                        <p className="text-sm">
                          Help students connect their learning styles to appropriate SHS tracks and future career paths
                          in Ghana's education system.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          {students.map(student => {
            const kolbAssessment = getLatestAssessment(student.id, 'kolb');
            const sternbergAssessment = getLatestAssessment(student.id, 'sternberg');
            const dualProcessAssessment = getLatestAssessment(student.id, 'dual-process');
            const recommendations = getStudentRecommendations(student);
            const progressData = getStudentProgressData(student.id);

            return (
              <TabsContent key={student.id} value={student.id} className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UserIcon className="h-5 w-5" />
                      {student.name}'s Profile
                    </CardTitle>
                    <CardDescription>
                      {student.educationLevel} Student • Age {student.age || 'N/A'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <h4 className="text-sm mb-2">Learning Style</h4>
                        {kolbAssessment ? (
                          <Badge>{kolbAssessment.score.kolb?.style}</Badge>
                        ) : (
                          <p className="text-sm text-muted-foreground">Not assessed yet</p>
                        )}
                      </div>
                      <div className="p-4 bg-green-50 rounded-lg">
                        <h4 className="text-sm mb-2">Thinking Style</h4>
                        {sternbergAssessment ? (
                          <Badge>{sternbergAssessment.score.sternberg?.style}</Badge>
                        ) : (
                          <p className="text-sm text-muted-foreground">Not assessed yet</p>
                        )}
                      </div>
                      <div className="p-4 bg-amber-50 rounded-lg">
                        <h4 className="text-sm mb-2">Decision Style</h4>
                        {dualProcessAssessment ? (
                          <Badge>{dualProcessAssessment.score.dualProcess?.style}</Badge>
                        ) : (
                          <p className="text-sm text-muted-foreground">Not assessed yet</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {progressData.length > 1 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Learning Style Progress</CardTitle>
                      <CardDescription>
                        Tracking {student.name}'s learning preferences over time
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={progressData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="CE" stroke="#ef4444" name="Concrete Experience" />
                            <Line type="monotone" dataKey="RO" stroke="#3b82f6" name="Reflective Observation" />
                            <Line type="monotone" dataKey="AC" stroke="#10b981" name="Abstract Conceptualization" />
                            <Line type="monotone" dataKey="AE" stroke="#f59e0b" name="Active Experimentation" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5" />
                      Personalized Teaching Recommendations
                    </CardTitle>
                    <CardDescription>
                      Tailored strategies for {student.name} based on their cognitive profile
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {recommendations.length > 0 ? (
                      <div className="space-y-3">
                        {recommendations.map((rec, index) => (
                          <div key={index} className="flex items-start gap-2 p-3 bg-muted rounded-lg">
                            <span className="text-green-600 mt-0.5">✓</span>
                            <span className="text-sm">{rec}</span>
                          </div>
                        ))}
                        <div className="p-3 bg-blue-50 rounded-lg mt-4">
                          <p className="text-sm">
                            These recommendations are based on {student.name}'s unique cognitive profile. 
                            Adjust your teaching approach to leverage their strengths while supporting areas for growth.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Complete assessments to receive personalized teaching recommendations for {student.name}.
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Educational Resources</CardTitle>
                    <CardDescription>
                      Suggested materials and activities for {student.name}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <h4 className="font-medium mb-1">Interactive Learning Activities</h4>
                        <p className="text-sm text-muted-foreground">
                          Incorporate hands-on experiments, group projects, and real-world problem-solving tasks.
                        </p>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <h4 className="font-medium mb-1">Digital Tools & Apps</h4>
                        <p className="text-sm text-muted-foreground">
                          Use educational technology that matches {student.name}'s learning preferences.
                        </p>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <h4 className="font-medium mb-1">Reading Materials</h4>
                        <p className="text-sm text-muted-foreground">
                          Provide texts and resources that align with {student.name}'s thinking style.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </div>
  );
}
