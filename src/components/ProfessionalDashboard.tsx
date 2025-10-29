import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User, Assessment } from '../types';
import { getUserAssessments } from '../utils/storage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, LabelList } from 'recharts';
import { Building2, FileText, TrendingUp, LogOut, Eye, GraduationCap, Lightbulb, Brain, BarChart3, Users } from 'lucide-react';
import { AssessmentTaking } from './AssessmentTaking';
import { AssessmentReport } from './AssessmentReport';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { FrameworkInfo } from './FrameworkInfo';
import { AssessmentHistory } from './AssessmentHistory';
import { ReflectionsViewer } from './ReflectionsViewer';

interface ProfessionalDashboardProps {
  user: User;
  onLogout: () => void;
}

export function ProfessionalDashboard({ user, onLogout }: ProfessionalDashboardProps) {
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

  const getRadarData = () => {
    const kolbAssessment = getLatestAssessment('kolb');
    const sternbergAssessment = getLatestAssessment('sternberg');
    const dualProcessAssessment = getLatestAssessment('dual-process');

    if (!kolbAssessment || !sternbergAssessment || !dualProcessAssessment) {
      return [];
    }

    return [
      {
        dimension: 'Concrete Experience',
        score: kolbAssessment.score.kolb?.scores.CE || 0,
      },
      {
        dimension: 'Reflective Observation',
        score: kolbAssessment.score.kolb?.scores.RO || 0,
      },
      {
        dimension: 'Abstract Conceptualization',
        score: kolbAssessment.score.kolb?.scores.AC || 0,
      },
      {
        dimension: 'Active Experimentation',
        score: kolbAssessment.score.kolb?.scores.AE || 0,
      },
      {
        dimension: 'Analytical Thinking',
        score: sternbergAssessment.score.sternberg?.scores.analytical || 0,
      },
      {
        dimension: 'Creative Thinking',
        score: sternbergAssessment.score.sternberg?.scores.creative || 0,
      },
      {
        dimension: 'Practical Thinking',
        score: sternbergAssessment.score.sternberg?.scores.practical || 0,
      },
      {
        dimension: 'Intuitive Decision',
        score: dualProcessAssessment.score.dualProcess?.scores.system1 || 0,
      },
      {
        dimension: 'Analytical Decision',
        score: dualProcessAssessment.score.dualProcess?.scores.system2 || 0,
      },
    ];
  };

  if (activeAssessment) {
    return (
      <AssessmentTaking
        userId={user.id}
        assessmentType={activeAssessment}
        onComplete={handleAssessmentComplete}
        onCancel={() => setActiveAssessment(null)}
        isOrganizational={true}
      />
    );
  }

  if (viewingReport) {
    return (
      <AssessmentReport
        assessment={viewingReport}
        userName={user.name}
        onBack={() => setViewingReport(null)}
        isOrganizational={true}
      />
    );
  }

  const radarData = getRadarData();
  const allAssessmentsCompleted = hasCompletedAssessment('kolb') && 
    hasCompletedAssessment('sternberg') && 
    hasCompletedAssessment('dual-process');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-foreground">Organizational Cognitive Assessment</h1>
              <p className="text-muted-foreground">{user.name} - {user.position}</p>
              <p className="text-sm text-muted-foreground">{user.organizationName}</p>
            </div>
            <div className="flex items-center gap-2">
              <FrameworkInfo userRole="professional" />
              <Button variant="outline" onClick={onLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-[1000px]">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="assessments">Assessments</TabsTrigger>
            <TabsTrigger value="track-record">Track Record</TabsTrigger>
            <TabsTrigger value="reflections">Reflections</TabsTrigger>
            <TabsTrigger value="supervisor">Supervisor</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Total Assessments</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{assessments.length}</div>
                  <p className="text-xs text-muted-foreground">
                    Organizational cognitive evaluations
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Organization Type</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{user.organizationType}</div>
                  <p className="text-xs text-muted-foreground">
                    Industry classification
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm">Completion Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {Math.round((assessments.length / 3) * 100)}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Of available frameworks
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Cognitive Profile Overview - Simplified Visualization */}
            {allAssessmentsCompleted && (
              <Card>
                <CardHeader>
                  <CardTitle>Organizational Cognitive Profile</CardTitle>
                  <CardDescription>
                    Multi-dimensional assessment of learning agility, thinking diversity, and decision intelligence
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80 bg-gradient-to-br from-purple-50/50 to-indigo-50/50 rounded-xl p-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={radarData}
                        margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                      >
                        <CartesianGrid 
                          strokeDasharray="3 3" 
                          stroke="hsl(var(--border))"
                          strokeOpacity={0.3}
                        />
                        <XAxis 
                          dataKey="dimension" 
                          angle={-20}
                          textAnchor="end"
                          height={80}
                          tick={{ fill: 'hsl(var(--foreground))' }}
                          stroke="hsl(var(--border))"
                        />
                        <YAxis 
                          domain={[0, 25]}
                          tick={{ fill: 'hsl(var(--muted-foreground))' }}
                          stroke="hsl(var(--border))"
                        />
                        <Tooltip 
                          formatter={(value) => [`${value} points`, 'Score']}
                          labelFormatter={(label) => `Dimension: ${label}`}
                        />
                        <Bar 
                          dataKey="score" 
                          radius={[8, 8, 0, 0]}
                          fill="#8b5cf6"
                        >
                          <LabelList 
                            dataKey="score" 
                            position="top" 
                            style={{ fill: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200 mt-4">
                    <h4 className="font-semibold mb-2">Understanding Your Cognitive Profile</h4>
                    <p className="text-sm mb-2">
                      This profile shows your strengths across different cognitive dimensions:
                    </p>
                    <ul className="text-xs space-y-1">
                      <li>• <strong>Learning Agility</strong>: Concrete Experience, Reflective Observation, Abstract Conceptualization, Active Experimentation</li>
                      <li>• <strong>Thinking Diversity</strong>: Analytical, Creative, and Practical Thinking</li>
                      <li>• <strong>Decision Intelligence</strong>: Intuitive (System 1) and Reflective (System 2) Decision-Making</li>
                    </ul>
                    <p className="text-xs mt-2">
                      Higher scores indicate stronger capabilities in those areas. A balanced profile shows versatility across cognitive dimensions.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Latest Results Summary */}
            {allAssessmentsCompleted && (
              <div className="grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <GraduationCap className="h-5 w-5 text-blue-600" />
                      Learning Agility
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Badge variant="outline" className="text-lg">
                        {getLatestAssessment('kolb')?.score.kolb?.style}
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-2">
                        Learning Agility Assessment
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-amber-600" />
                      Thinking Diversity
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Badge variant="outline" className="text-lg">
                        {getLatestAssessment('sternberg')?.score.sternberg?.style}
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-2">
                        Thinking Diversity Assessment
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="h-5 w-5 text-purple-600" />
                      Decision Intelligence
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Badge variant="outline" className="text-lg">
                        {getLatestAssessment('dual-process')?.score.dualProcess?.style}
                      </Badge>
                      <p className="text-sm text-muted-foreground mt-2">
                        Decision Intelligence Assessment
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="assessments" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-1">
              {/* Learning Agility Assessment */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="h-5 w-5 text-blue-600" />
                        Learning Agility Assessment
                      </CardTitle>
                      <CardDescription className="mt-2">
                        Measures how you learn from experience, reflect, conceptualize, and apply ideas
                        <br />
                        <span className="text-xs">Discover how you learn</span>
                      </CardDescription>
                    </div>
                    {hasCompletedAssessment('kolb') && (
                      <Badge variant="secondary">Completed</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {hasCompletedAssessment('kolb') ? (
                    <>
                      <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm">Your Learning Style: <strong>{getLatestAssessment('kolb')?.score.kolb?.style}</strong></p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Last assessed: {new Date(getLatestAssessment('kolb')?.completedAt || '').toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={() => setActiveAssessment('kolb')}>
                          Retake Assessment
                        </Button>
                        <Button variant="outline" onClick={() => setViewingReport(getLatestAssessment('kolb'))}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Report
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button onClick={() => setActiveAssessment('kolb')}>
                      Start Learning Agility Assessment
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Thinking Diversity Assessment */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Lightbulb className="h-5 w-5 text-amber-600" />
                        Thinking Diversity Assessment
                      </CardTitle>
                      <CardDescription className="mt-2">
                        Evaluates analytical, creative, and practical thinking capabilities
                        <br />
                        <span className="text-xs">Understand how you think</span>
                      </CardDescription>
                    </div>
                    {hasCompletedAssessment('sternberg') && (
                      <Badge variant="secondary">Completed</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {hasCompletedAssessment('sternberg') ? (
                    <>
                      <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm">Your Thinking Style: <strong>{getLatestAssessment('sternberg')?.score.sternberg?.style}</strong></p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Last assessed: {new Date(getLatestAssessment('sternberg')?.completedAt || '').toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={() => setActiveAssessment('sternberg')}>
                          Retake Assessment
                        </Button>
                        <Button variant="outline" onClick={() => setViewingReport(getLatestAssessment('sternberg'))}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Report
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button onClick={() => setActiveAssessment('sternberg')}>
                      Start Thinking Diversity Assessment
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Decision Intelligence Assessment */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Brain className="h-5 w-5 text-purple-600" />
                        Decision Intelligence Assessment
                      </CardTitle>
                      <CardDescription className="mt-2">
                        Analyzes your balance between intuitive and analytical decision-making
                        <br />
                        <span className="text-xs">Learn how you make decisions</span>
                      </CardDescription>
                    </div>
                    {hasCompletedAssessment('dual-process') && (
                      <Badge variant="secondary">Completed</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {hasCompletedAssessment('dual-process') ? (
                    <>
                      <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm">Your Decision Style: <strong>{getLatestAssessment('dual-process')?.score.dualProcess?.style}</strong></p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Last assessed: {new Date(getLatestAssessment('dual-process')?.completedAt || '').toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={() => setActiveAssessment('dual-process')}>
                          Retake Assessment
                        </Button>
                        <Button variant="outline" onClick={() => setViewingReport(getLatestAssessment('dual-process'))}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Report
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button onClick={() => setActiveAssessment('dual-process')}>
                      Start Decision Intelligence Assessment
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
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

          <TabsContent value="supervisor" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Team Assessment Review
                </CardTitle>
                <CardDescription>
                  Review and provide feedback on team members' cognitive assessments
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-semibold mb-2">Supervisor Tools</h4>
                    <p className="text-sm mb-3">
                      As a professional, you can review team members' cognitive profiles to better understand their strengths 
                      and development areas. This information can help with team composition, role alignment, and 
                      personalized development planning.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="p-3 bg-white rounded-lg">
                        <h5 className="font-medium mb-1">Team Cognitive Diversity</h5>
                        <p className="text-xs text-muted-foreground">
                          Analyze the cognitive diversity of your team to identify complementary strengths
                        </p>
                      </div>
                      <div className="p-3 bg-white rounded-lg">
                        <h5 className="font-medium mb-1">Individual Development</h5>
                        <p className="text-xs text-muted-foreground">
                          Provide personalized feedback based on cognitive profiles
                        </p>
                      </div>
                      <div className="p-3 bg-white rounded-lg">
                        <h5 className="font-medium mb-1">Role Alignment</h5>
                        <p className="text-xs text-muted-foreground">
                          Match team members to roles that align with their cognitive strengths
                        </p>
                      </div>
                    </div>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>Feedback & Recommendations</CardTitle>
                      <CardDescription>
                        Provide guidance based on team members' cognitive profiles
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="p-4 bg-green-50 rounded-lg">
                          <h4 className="font-medium mb-2">Leveraging Cognitive Strengths</h4>
                          <ul className="text-sm space-y-1">
                            <li>• Assign tasks that align with individual cognitive preferences</li>
                            <li>• Create diverse teams that balance different thinking styles</li>
                            <li>• Provide development opportunities in weaker areas</li>
                          </ul>
                        </div>
                        <div className="p-4 bg-amber-50 rounded-lg">
                          <h4 className="font-medium mb-2">Team Composition Tips</h4>
                          <ul className="text-sm space-y-1">
                            <li>• Balance analytical and creative thinkers in problem-solving teams</li>
                            <li>• Include both intuitive and reflective decision-makers in planning</li>
                            <li>• Ensure diverse learning styles in training and development initiatives</li>
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Lightbulb className="h-4 w-4" />
                      Collaborative Professional Growth
                    </h4>
                    <p className="text-sm">
                      Use these cognitive insights to foster collaborative professional growth. Share feedback with team 
                      members to help them understand their profiles and how to leverage their strengths while developing 
                      in areas that align with organizational goals.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
