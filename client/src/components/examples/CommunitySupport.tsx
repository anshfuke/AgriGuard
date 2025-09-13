import CommunitySupport from '../CommunitySupport';

export default function CommunitySupportExample() {
  const handleCallCounselor = () => {
    console.log('Calling counselor...');
    alert('Connecting to professional counselor...');
  };

  return <CommunitySupport onCallCounselor={handleCallCounselor} />;
}