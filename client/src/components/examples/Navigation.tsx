import Navigation from '../Navigation';

export default function NavigationExample() {
  const handleLogin = () => {
    console.log('Login clicked');
    alert('Redirecting to login...');
  };

  const handleLogout = () => {
    console.log('Logout clicked');
    alert('Logging out...');
  };

  const handleEmergencyCall = () => {
    console.log('Emergency call clicked');
    alert('Connecting to crisis helpline: 1800-XXX-XXXX');
  };

  const handleLanguageToggle = () => {
    console.log('Language toggled');
  };

  return (
    <Navigation
      isAuthenticated={false}
      onLogin={handleLogin}
      onLogout={handleLogout}
      onEmergencyCall={handleEmergencyCall}
      currentLanguage="en"
      onLanguageToggle={handleLanguageToggle}
    />
  );
}