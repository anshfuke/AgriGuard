import HeroSection from '../HeroSection';

export default function HeroSectionExample() {
  const handleGetStarted = () => {
    console.log('Get Started clicked');
    alert('Redirecting to signup...');
  };

  const handleLearnMore = () => {
    console.log('Learn More clicked');
    alert('Scrolling to features section...');
  };

  return <HeroSection onGetStarted={handleGetStarted} onLearnMore={handleLearnMore} />;
}