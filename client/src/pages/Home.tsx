import { useState } from 'react';
import Navigation from '@/components/Navigation';
import ThemeToggle from '@/components/ThemeToggle';
import WeatherCard from '@/components/WeatherCard';
import ClimateRiskDashboard from '@/components/ClimateRiskDashboard';
import MentalHealthChat from '@/components/MentalHealthChat';
import AgriMarketplace from '@/components/AgriMarketplace';
import CommunitySupport from '@/components/CommunitySupport';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, Shield, Heart, Users, ShoppingCart, TrendingUp } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'hi'>('en');
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleLogout = () => {
    window.location.href = '/api/logout';
  };

  const handleEmergencyCall = () => {
    alert('Connecting to 24/7 Crisis Helpline: 1800-599-0019');
    console.log('Emergency crisis helpline called');
  };

  const handleLanguageToggle = () => {
    setCurrentLanguage(prev => prev === 'en' ? 'hi' : 'en');
    console.log('Language toggled to:', currentLanguage === 'en' ? 'hindi' : 'english');
  };

  // TODO: Remove mock data - replace with real user data
  const mockWeatherData = {
    temperature: 32,
    condition: "sunny" as const,
    humidity: 72,
    windSpeed: 15,
    alerts: [
      {
        type: "high_temp" as const,
        message: "Heat wave warning - take precautions",
        severity: "high" as const
      }
    ]
  };

  const mockClimateRisks = [
    {
      type: "drought" as const,
      severity: "high" as const,
      probability: 78,
      description: "Extended dry period expected in next 2 weeks",
      actionRequired: true
    },
    {
      type: "heatwave" as const,
      severity: "medium" as const,
      probability: 55,
      description: "Above average temperatures forecasted",
      actionRequired: false
    },
    {
      type: "flood" as const,
      severity: "low" as const,
      probability: 23,
      description: "Low chance of heavy rainfall",
      actionRequired: false
    }
  ];

  const mockWeeklyData = [
    { date: '2024-01-01', temperature: 25, rainfall: 0, humidity: 65 },
    { date: '2024-01-02', temperature: 27, rainfall: 2, humidity: 70 },
    { date: '2024-01-03', temperature: 29, rainfall: 0, humidity: 60 },
    { date: '2024-01-04', temperature: 31, rainfall: 5, humidity: 75 },
    { date: '2024-01-05', temperature: 28, rainfall: 12, humidity: 80 },
    { date: '2024-01-06', temperature: 26, rainfall: 8, humidity: 72 },
    { date: '2024-01-07', temperature: 24, rainfall: 0, humidity: 68 }
  ];

  const handleAddToCart = (productId: string) => {
    console.log('Added product to cart:', productId);
  };

  const handleCheckout = () => {
    console.log('Initiating UPI checkout...');
    alert('Redirecting to UPI payment gateway...');
  };

  const handleCallCounselor = () => {
    console.log('Calling professional counselor...');
    alert('Connecting to licensed counselor...');
  };

  return (
    <div className="min-h-screen bg-background" data-testid="page-home">
      {/* Fixed Navigation */}
      <Navigation
        isAuthenticated={true}
        onLogin={() => {}}
        onLogout={handleLogout}
        onEmergencyCall={handleEmergencyCall}
        currentLanguage={currentLanguage}
        onLanguageToggle={handleLanguageToggle}
      />

      {/* Theme Toggle - Fixed Position */}
      <div className="fixed top-20 right-4 z-40">
        <ThemeToggle />
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        {/* Welcome Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-welcome">
              Welcome back{(user as any)?.firstName ? `, ${(user as any).firstName}` : ''}!
            </h1>
            <p className="text-muted-foreground">
              {currentLanguage === 'hi' 
                ? 'आज आपका कृषि और मानसिक स्वास्थ्य डैशबोर्ड' 
                : 'Your agriculture and mental wellness dashboard for today'}
            </p>
          </div>
          <Badge variant="outline" className="bg-green-100 text-green-800" data-testid="badge-status">
            Active Monitoring
          </Badge>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="hover-elevate" data-testid="card-stat-risk">
            <CardContent className="p-4 text-center">
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-orange-500" />
              <p className="text-2xl font-bold">Medium</p>
              <p className="text-sm text-muted-foreground">Climate Risk</p>
            </CardContent>
          </Card>
          <Card className="hover-elevate" data-testid="card-stat-wellness">
            <CardContent className="p-4 text-center">
              <Heart className="w-8 h-8 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">Good</p>
              <p className="text-sm text-muted-foreground">Wellness Score</p>
            </CardContent>
          </Card>
          <Card className="hover-elevate" data-testid="card-stat-community">
            <CardContent className="p-4 text-center">
              <Users className="w-8 h-8 mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold">127</p>
              <p className="text-sm text-muted-foreground">Community Posts</p>
            </CardContent>
          </Card>
          <Card className="hover-elevate" data-testid="card-stat-savings">
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-purple-500" />
              <p className="text-2xl font-bold">₹2.4K</p>
              <p className="text-sm text-muted-foreground">Saved This Month</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6" data-testid="tabs-dashboard">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="dashboard" className="flex items-center gap-2" data-testid="tab-dashboard">
              <Shield className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="mental-health" className="flex items-center gap-2" data-testid="tab-mental-health">
              <Heart className="w-4 h-4" />
              Mental Health
            </TabsTrigger>
            <TabsTrigger value="community" className="flex items-center gap-2" data-testid="tab-community">
              <Users className="w-4 h-4" />
              Community
            </TabsTrigger>
            <TabsTrigger value="marketplace" className="flex items-center gap-2" data-testid="tab-marketplace">
              <ShoppingCart className="w-4 h-4" />
              Marketplace
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Content */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <ClimateRiskDashboard 
                  risks={mockClimateRisks}
                  weeklyData={mockWeeklyData}
                  location="Nashik District, Maharashtra"
                />
              </div>
              <div className="space-y-6">
                <WeatherCard 
                  location="Nashik, Maharashtra"
                  data={mockWeatherData}
                />
                <Card data-testid="card-quick-actions">
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={handleEmergencyCall}
                      data-testid="button-quick-emergency"
                    >
                      <AlertTriangle className="w-4 h-4 mr-2 text-red-500" />
                      Crisis Helpline
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => setActiveTab('marketplace')}
                      data-testid="button-quick-marketplace"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2 text-green-500" />
                      Climate Solutions
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => setActiveTab('community')}
                      data-testid="button-quick-community"
                    >
                      <Users className="w-4 h-4 mr-2 text-blue-500" />
                      Join Discussion
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Mental Health Content */}
          <TabsContent value="mental-health" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MentalHealthChat onEmergencyCall={handleEmergencyCall} />
              <Card data-testid="card-wellness-tips">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-red-500" />
                    Daily Wellness Tips
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <h4 className="font-medium text-green-800 mb-2">Today's Focus: Mindful Breathing</h4>
                    <p className="text-sm text-green-700">
                      Take 5 minutes to practice deep breathing. This helps reduce climate anxiety 
                      and improves decision-making capacity.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Stress Management Resources</h4>
                    <ul className="text-sm space-y-1 text-muted-foreground">
                      <li>• Morning meditation (5 min)</li>
                      <li>• Connect with fellow farmers</li>
                      <li>• Plan tomorrow's farm activities</li>
                      <li>• Evening gratitude practice</li>
                    </ul>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={handleCallCounselor}
                    data-testid="button-book-counselor"
                  >
                    Book Counselor Session
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Community Content */}
          <TabsContent value="community">
            <CommunitySupport onCallCounselor={handleCallCounselor} />
          </TabsContent>

          {/* Marketplace Content */}
          <TabsContent value="marketplace">
            <AgriMarketplace onAddToCart={handleAddToCart} onCheckout={handleCheckout} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}