import { useState } from 'react';
import Navigation from '@/components/Navigation';
import HeroSection from '@/components/HeroSection';
import ThemeToggle from '@/components/ThemeToggle';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Heart, Users, Cloud, Smartphone, CheckCircle, Phone, Globe } from "lucide-react";
import iotImage from "@assets/generated_images/IoT_farming_technology_4461a0bc.png";

export default function Landing() {
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'hi'>('en');

  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  const handleEmergencyCall = () => {
    alert('Connecting to 24/7 Crisis Helpline: 1800-599-0019');
    console.log('Emergency crisis helpline called');
  };

  const handleLanguageToggle = () => {
    setCurrentLanguage(prev => prev === 'en' ? 'hi' : 'en');
    console.log('Language toggled to:', currentLanguage === 'en' ? 'hindi' : 'english');
  };

  const handleGetStarted = () => {
    handleLogin();
  };

  const handleLearnMore = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background" data-testid="page-landing">
      {/* Fixed Navigation */}
      <Navigation
        isAuthenticated={false}
        onLogin={handleLogin}
        onLogout={() => {}}
        onEmergencyCall={handleEmergencyCall}
        currentLanguage={currentLanguage}
        onLanguageToggle={handleLanguageToggle}
      />

      {/* Theme Toggle - Fixed Position */}
      <div className="fixed top-20 right-4 z-40">
        <ThemeToggle />
      </div>

      {/* Hero Section */}
      <HeroSection onGetStarted={handleGetStarted} onLearnMore={handleLearnMore} />

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30" data-testid="section-features">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 bg-primary/10 text-primary border-primary/20">
              Complete Solution
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Three Pillars of Farmer Resilience
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Addressing the intersection of climate challenges and mental health 
              with technology-enabled support systems
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {/* Climate Alerts */}
            <Card className="hover-elevate border-2 border-primary/20" data-testid="card-feature-climate">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Cloud className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl">Real-time Climate Alerts</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <p className="text-muted-foreground">
                  Hyperlocal weather monitoring with IoT sensors and satellite data 
                  providing precise climate risk assessments
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    Drought & flood predictions
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    Temperature & humidity tracking
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    Crop-specific recommendations
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Mental Health Support */}
            <Card className="hover-elevate border-2 border-red-200" data-testid="card-feature-mental">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl">AI-Powered Mental Health</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <p className="text-muted-foreground">
                  24/7 mental health support with regional language AI chatbot 
                  and crisis intervention systems
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    Hindi & English voice support
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    Anonymous crisis helpline
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    Professional counselor access
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Community & Marketplace */}
            <Card className="hover-elevate border-2 border-blue-200" data-testid="card-feature-community">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-xl">Community & Marketplace</CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <p className="text-muted-foreground">
                  Connect with fellow farmers and access discounted agricultural 
                  supplies through integrated UPI marketplace
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    Peer support forums
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    Discounted climate-resilient supplies
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    UPI integrated payments
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Technology Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <img 
                src={iotImage} 
                alt="IoT farming technology" 
                className="rounded-lg shadow-lg w-full"
                data-testid="img-iot-technology"
              />
            </div>
            <div className="space-y-6">
              <Badge variant="outline" className="bg-green-100 text-green-800">
                Technology-Enabled Agriculture
              </Badge>
              <h3 className="text-3xl font-bold">
                Modern Solutions for Traditional Farming
              </h3>
              <p className="text-lg text-muted-foreground">
                Integrating IoT sensors, satellite imagery, and AI to provide 
                real-time insights that help farmers make informed decisions
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-primary" />
                  <span>Predictive climate risk scoring</span>
                </div>
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-primary" />
                  <span>Mobile-first design for rural connectivity</span>
                </div>
                <div className="flex items-center gap-3">
                  <Globe className="w-5 h-5 text-primary" />
                  <span>Multi-language voice interactions</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="py-20 bg-primary text-primary-foreground" data-testid="section-impact">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-12">Making a Real Difference</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div data-testid="stat-target-farmers">
              <p className="text-4xl md:text-5xl font-bold mb-2">50M+</p>
              <p className="text-lg opacity-90">Target Farmers</p>
            </div>
            <div data-testid="stat-districts">
              <p className="text-4xl md:text-5xl font-bold mb-2">700+</p>
              <p className="text-lg opacity-90">Districts Covered</p>
            </div>
            <div data-testid="stat-languages">
              <p className="text-4xl md:text-5xl font-bold mb-2">15+</p>
              <p className="text-lg opacity-90">Regional Languages</p>
            </div>
            <div data-testid="stat-support">
              <p className="text-4xl md:text-5xl font-bold mb-2">24/7</p>
              <p className="text-lg opacity-90">Crisis Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20" data-testid="section-cta">
        <div className="container mx-auto px-4 text-center">
          <Card className="max-w-2xl mx-auto border-2 border-primary/20 bg-gradient-to-b from-primary/5 to-transparent">
            <CardContent className="p-12">
              <h2 className="text-3xl font-bold mb-4">Ready to Build Resilience?</h2>
              <p className="text-lg text-muted-foreground mb-8">
                Join thousands of farmers already using AgriGuard to navigate 
                climate challenges with confidence and mental wellness support.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" onClick={handleGetStarted} data-testid="button-cta-start">
                  Start Your Journey
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={handleEmergencyCall}
                  className="bg-red-50 text-red-600 hover:bg-red-100 border-red-200"
                  data-testid="button-cta-emergency"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  Need Immediate Help?
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted py-12" data-testid="footer-main">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold">AgriGuard</span>
          </div>
          <p className="text-muted-foreground mb-4">
            Building climate and mental resilience for Indian farmers
          </p>
          <p className="text-sm text-muted-foreground">
            A technology solution for Sustainable Development Goals 1, 2, 3, and 13
          </p>
        </div>
      </footer>
    </div>
  );
}