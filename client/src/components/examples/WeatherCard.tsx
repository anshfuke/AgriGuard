import WeatherCard from '../WeatherCard';

export default function WeatherCardExample() {
  const mockWeatherData = {
    temperature: 28,
    condition: "sunny" as const,
    humidity: 65,
    windSpeed: 12,
    alerts: [
      {
        type: "high_temp" as const,
        message: "High temperature expected tomorrow",
        severity: "medium" as const
      }
    ]
  };

  return <WeatherCard location="Pune, Maharashtra" data={mockWeatherData} />;
}