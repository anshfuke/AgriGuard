import MentalHealthChat from '../MentalHealthChat';

export default function MentalHealthChatExample() {
  const handleEmergencyCall = () => {
    console.log('Emergency call initiated');
    alert('Connecting to crisis helpline...');
  };

  return <MentalHealthChat onEmergencyCall={handleEmergencyCall} />;
}