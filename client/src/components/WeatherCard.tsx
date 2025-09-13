import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cloud, Sun, Thermometer, Droplets, Wind, AlertTriangle } from "lucide-react";

interface WeatherData {
  temperature: number;
  condition: "sunny" | "cloudy" | "rainy" | "stormy";
  humidity: number;
  windSpeed: number;
  alerts?: Array<{
    type: "high_temp" | "heavy_rain" | "drought" | "frost";
    message: string;
    severity: "low" | "medium" | "high";
  }>;
}

interface WeatherCardProps {
  location: string;
  data: WeatherData;
}

export default function WeatherCard({ location, data }: WeatherCardProps) {
  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case "sunny": return <Sun className="w-8 h-8 text-yellow-500" />;
      case "cloudy": return <Cloud className="w-8 h-8 text-gray-500" />;
      case "rainy": return <Droplets className="w-8 h-8 text-blue-500" />;
      case "stormy": return <Cloud className="w-8 h-8 text-gray-800" />;
      default: return <Sun className="w-8 h-8" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low": return "bg-yellow-100 text-yellow-800";
      case "medium": return "bg-orange-100 text-orange-800";
      case "high": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="hover-elevate" data-testid="card-weather">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span data-testid="text-location">{location}</span>
          {getWeatherIcon(data.condition)}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <Thermometer className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-semibold" data-testid="text-temperature">{data.temperature}°C</p>
            <p className="text-sm text-muted-foreground">Temperature</p>
          </div>
          <div className="text-center">
            <Droplets className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-semibold" data-testid="text-humidity">{data.humidity}%</p>
            <p className="text-sm text-muted-foreground">Humidity</p>
          </div>
          <div className="text-center">
            <Wind className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-semibold" data-testid="text-windspeed">{data.windSpeed} km/h</p>
            <p className="text-sm text-muted-foreground">Wind</p>
          </div>
        </div>

        {data.alerts && data.alerts.length > 0 && (
          <div className="space-y-2" data-testid="section-alerts">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Weather Alerts
            </h4>
            {data.alerts.map((alert, index) => (
              <Badge 
                key={index}
                variant="outline"
                className={getSeverityColor(alert.severity)}
                data-testid={`badge-alert-${index}`}
              >
                {alert.message}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}