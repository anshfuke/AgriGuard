import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Cloud, Sun, Thermometer, Droplets, Wind, AlertTriangle, RefreshCw } from "lucide-react";
import { useQuery } from '@tanstack/react-query';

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

export default function WeatherCard({ location, data: initialData }: WeatherCardProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch real weather data
  const { data: weatherData, isLoading, error, refetch } = useQuery({
    queryKey: ['weather', location],
    queryFn: async () => {
      const response = await fetch(`/api/climate/current/${encodeURIComponent(location)}`);
      if (!response.ok) throw new Error('Failed to fetch weather data');
      const result = await response.json();
      return result;
    },
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes
    staleTime: 5 * 60 * 1000, // Consider data stale after 5 minutes
  });

  // Use real data if available, fallback to initial data
  const displayData = weatherData?.weather ? {
    temperature: Math.round(weatherData.weather.temperature),
    condition: weatherData.weather.condition,
    humidity: weatherData.weather.humidity,
    windSpeed: Math.round(weatherData.weather.windSpeed),
    alerts: [] // TODO: Convert climate risks to alerts format
  } : initialData;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsRefreshing(false);
    }
  };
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
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleRefresh}
              disabled={isRefreshing || isLoading}
              data-testid="button-refresh-weather"
            >
              <RefreshCw className={`w-4 h-4 ${(isRefreshing || isLoading) ? 'animate-spin' : ''}`} />
            </Button>
            {getWeatherIcon(displayData.condition)}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="text-sm text-red-600 bg-red-50 p-2 rounded-md" data-testid="error-weather">
            Failed to load weather data. Using cached data.
          </div>
        )}
        
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <Thermometer className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-semibold" data-testid="text-temperature">
              {displayData.temperature}°C
            </p>
            <p className="text-sm text-muted-foreground">Temperature</p>
          </div>
          <div className="text-center">
            <Droplets className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-semibold" data-testid="text-humidity">
              {displayData.humidity}%
            </p>
            <p className="text-sm text-muted-foreground">Humidity</p>
          </div>
          <div className="text-center">
            <Wind className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
            <p className="text-2xl font-semibold" data-testid="text-windspeed">
              {displayData.windSpeed} km/h
            </p>
            <p className="text-sm text-muted-foreground">Wind</p>
          </div>
        </div>
        
        {weatherData?.recommendations && (
          <div className="space-y-2" data-testid="section-recommendations">
            <h4 className="text-sm font-medium">Farm Recommendations</h4>
            <div className="space-y-1">
              {weatherData.recommendations.slice(0, 2).map((rec: string, index: number) => (
                <p key={index} className="text-xs text-muted-foreground">• {rec}</p>
              ))}
            </div>
          </div>
        )}

        {displayData.alerts && displayData.alerts.length > 0 && (
          <div className="space-y-2" data-testid="section-alerts">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Weather Alerts
            </h4>
            {displayData.alerts.map((alert, index) => (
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
        
        {weatherData?.lastUpdated && (
          <div className="text-xs text-muted-foreground text-center" data-testid="text-last-updated">
            Last updated: {new Date(weatherData.lastUpdated).toLocaleTimeString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}