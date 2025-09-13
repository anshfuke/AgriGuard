import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Shield, Heart, Smartphone, Users } from "lucide-react";
import heroImage from "@assets/generated_images/Farmers_using_technology_together_783c991a.png";

interface HeroSectionProps {
  onGetStarted: () => void;
  onLearnMore: () => void;
}

export default function HeroSection({ onGetStarted, onLearnMore }: HeroSectionProps) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Hero Background with Gradient Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/40" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center text-white">
          {/* Badge */}
          <Badge variant="outline" className="mb-6 bg-white/20 border-white/30 text-white backdrop-blur-sm" 
                 data-testid="badge-climate-solution">
            🌾 Climate-Mental Resilience Solution
          </Badge>

          {/* Main Heading */}
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight" data-testid="text-hero-title">
            Supporting Farmers Through
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-green-300">
              Climate & Mental Challenges
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl mb-8 leading-relaxed opacity-90" data-testid="text-hero-subtitle">
            Real-time climate alerts, AI-powered mental health support, and marketplace access 
            for resilient farming communities across India
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              size="lg" 
              onClick={onGetStarted}
              className="bg-white text-primary hover:bg-white/90 font-semibold"
              data-testid="button-get-started"
            >
              Get Started Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={onLearnMore}
              className="border-white/30 bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <Card className="bg-white/10 border-white/20 backdrop-blur-sm hover-elevate" data-testid="card-feature-climate">
              <CardContent className="p-6 text-center">
                <Shield className="w-12 h-12 mx-auto mb-4 text-yellow-300" />
                <h3 className="font-semibold text-lg mb-2">Climate Protection</h3>
                <p className="text-sm opacity-90">Hyperlocal weather alerts and risk assessments</p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 border-white/20 backdrop-blur-sm hover-elevate" data-testid="card-feature-mental">
              <CardContent className="p-6 text-center">
                <Heart className="w-12 h-12 mx-auto mb-4 text-red-300" />
                <h3 className="font-semibold text-lg mb-2">Mental Wellness</h3>
                <p className="text-sm opacity-90">AI chatbot and crisis support in regional languages</p>
              </CardContent>
            </Card>

            <Card className="bg-white/10 border-white/20 backdrop-blur-sm hover-elevate" data-testid="card-feature-community">
              <CardContent className="p-6 text-center">
                <Users className="w-12 h-12 mx-auto mb-4 text-green-300" />
                <h3 className="font-semibold text-lg mb-2">Community Support</h3>
                <p className="text-sm opacity-90">Connect with peers and access discounted supplies</p>
              </CardContent>
            </Card>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-12 text-center">
            <div data-testid="stat-farmers">
              <p className="text-3xl font-bold">10M+</p>
              <p className="text-sm opacity-80">Farmers Supported</p>
            </div>
            <div data-testid="stat-alerts">
              <p className="text-3xl font-bold">24/7</p>
              <p className="text-sm opacity-80">Climate Alerts</p>
            </div>
            <div data-testid="stat-languages">
              <p className="text-3xl font-bold">5+</p>
              <p className="text-sm opacity-80">Regional Languages</p>
            </div>
            <div data-testid="stat-response">
              <p className="text-3xl font-bold">&lt;2min</p>
              <p className="text-sm opacity-80">Crisis Response</p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Responsiveness Indicator */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
        <Smartphone className="w-6 h-6 text-white/60 animate-bounce" />
      </div>
    </section>
  );
}