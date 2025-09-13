import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Phone, Globe, Shield, Heart, Users } from "lucide-react";

interface NavigationProps {
  isAuthenticated: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onEmergencyCall: () => void;
  currentLanguage: 'en' | 'hi';
  onLanguageToggle: () => void;
}

export default function Navigation({ 
  isAuthenticated, 
  onLogin, 
  onLogout, 
  onEmergencyCall, 
  currentLanguage,
  onLanguageToggle 
}: NavigationProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Shield, href: '/dashboard' },
    { id: 'mental-health', label: 'Mental Health', icon: Heart, href: '/mental-health' },
    { id: 'community', label: 'Community', icon: Users, href: '/community' },
    { id: 'marketplace', label: 'Marketplace', icon: Users, href: '/marketplace' }
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b" data-testid="navigation-main">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2" data-testid="brand-logo">
            <Shield className="w-8 h-8 text-primary" />
            <span className="text-xl font-bold">AgriGuard</span>
            <Badge variant="outline" className="hidden sm:inline-flex bg-green-100 text-green-800">
              Climate-Mental Support
            </Badge>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {isAuthenticated && (
              <div className="flex items-center gap-4">
                {navItems.map((item) => (
                  <Button
                    key={item.id}
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-2"
                    data-testid={`nav-link-${item.id}`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                ))}
              </div>
            )}

            {/* Emergency Call Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={onEmergencyCall}
              className="bg-red-50 text-red-600 hover:bg-red-100 border-red-200"
              data-testid="button-emergency-call"
            >
              <Phone className="w-4 h-4 mr-2" />
              Crisis Helpline
            </Button>

            {/* Language Toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={onLanguageToggle}
              data-testid="button-language-toggle"
            >
              <Globe className="w-4 h-4 mr-2" />
              {currentLanguage === 'en' ? 'हिं' : 'EN'}
            </Button>

            {/* Auth Button */}
            {isAuthenticated ? (
              <Button
                variant="outline"
                onClick={onLogout}
                data-testid="button-logout"
              >
                Logout
              </Button>
            ) : (
              <Button
                onClick={onLogin}
                data-testid="button-login"
              >
                Login
              </Button>
            )}
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" data-testid="button-mobile-menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col gap-6 pt-6">
                  {/* Mobile Brand */}
                  <div className="flex items-center gap-2">
                    <Shield className="w-6 h-6 text-primary" />
                    <span className="text-lg font-bold">AgriGuard</span>
                  </div>

                  {/* Mobile Navigation Links */}
                  {isAuthenticated && (
                    <div className="space-y-2">
                      {navItems.map((item) => (
                        <Button
                          key={item.id}
                          variant="ghost"
                          className="w-full justify-start"
                          onClick={() => setIsMobileMenuOpen(false)}
                          data-testid={`nav-mobile-${item.id}`}
                        >
                          <item.icon className="w-4 h-4 mr-2" />
                          {item.label}
                        </Button>
                      ))}
                    </div>
                  )}

                  {/* Mobile Action Buttons */}
                  <div className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full bg-red-50 text-red-600 hover:bg-red-100 border-red-200"
                      onClick={() => {
                        onEmergencyCall();
                        setIsMobileMenuOpen(false);
                      }}
                      data-testid="button-mobile-emergency"
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      Crisis Helpline
                    </Button>

                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={onLanguageToggle}
                      data-testid="button-mobile-language"
                    >
                      <Globe className="w-4 h-4 mr-2" />
                      Switch to {currentLanguage === 'en' ? 'हिंदी' : 'English'}
                    </Button>

                    {isAuthenticated ? (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          onLogout();
                          setIsMobileMenuOpen(false);
                        }}
                        data-testid="button-mobile-logout"
                      >
                        Logout
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        onClick={() => {
                          onLogin();
                          setIsMobileMenuOpen(false);
                        }}
                        data-testid="button-mobile-login"
                      >
                        Login
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}