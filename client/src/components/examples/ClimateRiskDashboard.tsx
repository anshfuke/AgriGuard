import ClimateRiskDashboard from '../ClimateRiskDashboard';

export default function ClimateRiskDashboardExample() {
  const mockRisks = [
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

  return (
    <ClimateRiskDashboard 
      risks={mockRisks} 
      weeklyData={mockWeeklyData}
      location="Nashik District, Maharashtra" 
    />
  );
}