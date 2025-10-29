import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { User, Assessment } from '../types';
import { getUserAssessments, getUserReflections } from '../utils/storage';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { BookOpen, FileText, TrendingUp, LogOut, Eye, Info, BarChart3, Home, GraduationCap, Lightbulb, Target } from 'lucide-react';
import { AssessmentTaking } from './AssessmentTaking';
import { AssessmentReport } from './AssessmentReport';
import { FrameworkInfo } from './FrameworkInfo';
import { AssessmentHistory } from './AssessmentHistory';
import { ReflectionsViewer } from './ReflectionsViewer';

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
}

export function StudentDashboard({ user, onLogout }: StudentDashboardProps) {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [activeAssessment, setActiveAssessment] = useState<'kolb' | 'sternberg' | 'dual-process' | null>(null);
  const [viewingReport, setViewingReport] = useState<Assessment | null>(null);

  useEffect(() => {
    loadAssessments();
  }, [user.id]);

  const loadAssessments = () => {
    const userAssessments = getUserAssessments(user.id);
    setAssessments(userAssessments);
  };

  const hasCompletedAssessment = (type: 'kolb' | 'sternberg' | 'dual-process') => {
    return assessments.some(a => a.type === type);
  };

  const getLatestAssessment = (type: 'kolb' | 'sternberg' | 'dual-process') => {
    return assessments.filter(a => a.type === type).sort((a, b) => 
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    )[0];
  };

  const handleAssessmentComplete = (assessment: Assessment) => {
    loadAssessments();
    setActiveAssessment(null);
    setViewingReport(assessment);
  };

  const getTrendData = () => {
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

  if (activeAssessment) {
    return (
      <AssessmentTaking
        userId={user.id}
        assessmentType={activeAssessment}
        onComplete={handleAssessmentComplete}
        onCancel={() => setActiveAssessment(null)}
      />
    );
  }

  if (viewingReport) {
    return (
      <AssessmentReport
        assessment={viewingReport}
        userName={user.name}
        onBack={() => setViewingReport(null)}
      />
    );
  }

  const trendData = getTrendData();
  const reflections = getUserReflections(user.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl">Welcome, {user.name}</h1>
            <p className="text-sm text-muted-foreground">
              {user.educationLevel} Student
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FrameworkInfo userRole="student" />
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 space-y-6">
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 mb-6">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="track-record" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Track Record
            </TabsTrigger>
            <TabsTrigger value="reflections" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Reflections
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader>
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-blue-500 text-white mb-4 mx-auto">
                <GraduationCap className="h-8 w-8" />
              </div>
              <CardTitle className="flex items-center gap-2 justify-center">
                <BookOpen className="h-5 w-5" />
                Your Learning Style
              </CardTitle>
              <CardDescription className="text-center">
                Discover how you learn
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasCompletedAssessment('kolb') ? (
                <>
                  <Badge variant="secondary" className="mx-auto block w-fit">Completed</Badge>
                  <div className="space-y-2">
                    <Button 
                      className="w-full bg-blue-500 hover:bg-blue-600" 
                      variant="default"
                      onClick={() => setViewingReport(getLatestAssessment('kolb'))}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Report
                    </Button>
                    <Button 
                      className="w-full bg-blue-400 hover:bg-blue-500 text-blue-900"
                      variant="secondary"
                      onClick={() => setActiveAssessment('kolb')}
                    >
                      Retake Assessment
                    </Button>
                  </div>
                </>
              ) : (
                <Button 
                  className="w-full bg-blue-500 hover:bg-blue-600"
                  onClick={() => setActiveAssessment('kolb')}
                >
                  Start Assessment
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader>
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-500 text-white mb-4 mx-auto">
                <Lightbulb className="h-8 w-8" />
              </div>
              <CardTitle className="flex items-center gap-2 justify-center">
                <BookOpen className="h-5 w-5" />
                Your Thinking Style
              </CardTitle>
              <CardDescription className="text-center">
                Understand how you think
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasCompletedAssessment('sternberg') ? (
                <>
                  <Badge variant="secondary" className="mx-auto block w-fit">Completed</Badge>
                  <div className="space-y-2">
                    <Button 
                      className="w-full bg-green-500 hover:bg-green-600" 
                      variant="default"
                      onClick={() => setViewingReport(getLatestAssessment('sternberg'))}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Report
                    </Button>
                    <Button 
                      className="w-full bg-green-400 hover:bg-green-500 text-green-900"
                      variant="secondary"
                      onClick={() => setActiveAssessment('sternberg')}
                    >
                      Retake Assessment
                    </Button>
                  </div>
                </>
              ) : (
                <Button 
                  className="w-full bg-green-500 hover:bg-green-600"
                  onClick={() => setActiveAssessment('sternberg')}
                >
                  Start Assessment
                </Button>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <CardHeader>
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-amber-500 text-white mb-4 mx-auto">
                <Target className="h-8 w-8" />
              </div>
              <CardTitle className="flex items-center gap-2 justify-center">
                <BookOpen className="h-5 w-5" />
                Your Decision Style
              </CardTitle>
              <CardDescription className="text-center">
                Learn how you make decisions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {hasCompletedAssessment('dual-process') ? (
                <>
                  <Badge variant="secondary" className="mx-auto block w-fit">Completed</Badge>
                  <div className="space-y-2">
                    <Button 
                      className="w-full bg-amber-500 hover:bg-amber-600" 
                      variant="default"
                      onClick={() => setViewingReport(getLatestAssessment('dual-process'))}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Report
                    </Button>
                    <Button 
                      className="w-full bg-amber-400 hover:bg-amber-500 text-amber-900"
                      variant="secondary"
                      onClick={() => setActiveAssessment('dual-process')}
                    >
                      Retake Assessment
                    </Button>
                  </div>
                </>
              ) : (
                <Button 
                  className="w-full bg-amber-500 hover:bg-amber-600"
                  onClick={() => setActiveAssessment('dual-process')}
                >
                  Start Assessment
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {trendData.length > 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Your Learning Style Trends
              </CardTitle>
              <CardDescription>
                Track how your learning preferences change over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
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

        {reflections.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Your Reflections
              </CardTitle>
              <CardDescription>
                Review your past reflections and insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {reflections.slice(0, 3).map(reflection => (
                  <div key={reflection.id} className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">
                      {new Date(reflection.createdAt).toLocaleDateString()}
                    </p>
                    <p className="text-sm">{reflection.content}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
          </TabsContent>

          <TabsContent value="track-record" className="space-y-6">
            <AssessmentHistory 
              assessments={assessments}
              onViewReport={(assessment) => setViewingReport(assessment)}
            />
          </TabsContent>

          <TabsContent value="reflections" className="space-y-6">
            <ReflectionsViewer 
              userId={user.id}
              onViewAssessment={(assessment) => setViewingReport(assessment)}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
