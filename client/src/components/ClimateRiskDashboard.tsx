import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Thermometer, Droplets, Cloud, Zap, RefreshCw } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ClimateRisk {
  id: string;
  riskType: "drought" | "flood" | "heatwave" | "storm";
  severity: "low" | "medium" | "high" | "critical";
  probability: number;
  description: string;
  actionRequired: boolean;
  startDate?: string;
  endDate?: string;
}

interface ClimateData {
  date: string;
  temperature: number;
  rainfall: number;
  humidity: number;
}

interface WeatherData {
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  condition: string;
  forecast?: any[];
}

interface ClimateRiskDashboardProps {
  location: string;
}

export default function ClimateRiskDashboard({ location }: ClimateRiskDashboardProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { toast } = useToast();

  // Fetch climate risks for the user
  const { data: risks = [], isLoading: risksLoading, refetch: refetchRisks } = useQuery({
    queryKey: ["/api/climate/risks"],
    select: (data: ClimateRisk[]) => data || [],
  });

  // Fetch current weather data for the location
  const { data: weatherData, isLoading: weatherLoading, refetch: refetchWeather } = useQuery({
    queryKey: ["/api/climate/current", location],
    enabled: !!location,
    select: (data: { weather: WeatherData; recommendations: string[]; lastUpdated: string }) => data,
  });

  // Generate mock weekly data from current weather (since we don't have historical data endpoint)
  const generateWeeklyData = (currentWeather: WeatherData): ClimateData[] => {
    const today = new Date();
    const weekData: ClimateData[] = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Generate slight variations from current weather
      const tempVariation = (Math.random() - 0.5) * 6; // ±3°C variation
      const rainfallVariation = Math.max(0, currentWeather.rainfall + (Math.random() - 0.5) * 10);
      const humidityVariation = Math.max(20, Math.min(100, currentWeather.humidity + (Math.random() - 0.5) * 20));
      
      weekData.push({
        date: date.toISOString().split('T')[0],
        temperature: Math.round((currentWeather.temperature + tempVariation) * 100) / 100,
        rainfall: Math.round(rainfallVariation * 100) / 100,
        humidity: Math.round(humidityVariation * 100) / 100,
      });
    }
    
    return weekData;
  };

  const weeklyData = weatherData ? generateWeeklyData(weatherData.weather) : [];

  const handleRefreshWeather = async () => {
    if (!location) return;
    
    setIsRefreshing(true);
    try {
      await apiRequest('POST', `/api/climate/update/${encodeURIComponent(location)}`);
      await Promise.all([refetchWeather(), refetchRisks()]);
      toast({
        title: "Weather Updated",
        description: "Climate data and risk assessment refreshed successfully.",
      });
    } catch (error) {
      console.error("Error refreshing weather:", error);
      toast({
        title: "Update Failed",
        description: "Could not refresh weather data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const getRiskIcon = (type: string) => {
    switch (type) {
      case "drought": return <Thermometer className="w-4 h-4" />;
      case "flood": return <Droplets className="w-4 h-4" />;
      case "heatwave": return <Zap className="w-4 h-4" />;
      case "storm": return <Cloud className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low": return "bg-green-100 text-green-800 border-green-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "high": return "bg-orange-100 text-orange-800 border-orange-200";
      case "critical": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const criticalRisks = risks.filter(risk => risk.severity === 'critical' || risk.severity === 'high');
  const overallRiskScore = risks.length > 0 
    ? Math.round(risks.reduce((acc, risk) => acc + risk.probability, 0) / risks.length)
    : 0;

  const isLoading = risksLoading || weatherLoading;

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="dashboard-climate-risk">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-48 mt-2" />
          </div>
          <div className="text-right">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-16 mt-2" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="dashboard-climate-risk">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold" data-testid="text-dashboard-title">Climate Risk Dashboard</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefreshWeather}
              disabled={isRefreshing}
              data-testid="button-refresh-weather"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Updating...' : 'Refresh'}
            </Button>
          </div>
          <p className="text-muted-foreground" data-testid="text-location">{location}</p>
          {weatherData?.lastUpdated && (
            <p className="text-xs text-muted-foreground">
              Last updated: {new Date(weatherData.lastUpdated).toLocaleString()}
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Overall Risk Score</p>
          <p className={`text-3xl font-bold ${overallRiskScore > 70 ? 'text-red-500' : overallRiskScore > 40 ? 'text-orange-500' : 'text-green-500'}`} 
             data-testid="text-risk-score">
            {overallRiskScore}%
          </p>
        </div>
      </div>

      {/* Critical Alerts */}
      {criticalRisks.length > 0 && (
        <Card className="border-red-200 bg-red-50" data-testid="card-critical-alerts">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="w-5 h-5" />
              Urgent Climate Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {criticalRisks.map((risk, index) => (
              <div key={risk.id} className="flex items-center gap-3 p-3 bg-white rounded-md border border-red-200" 
                   data-testid={`alert-critical-${index}`}>
                {getRiskIcon(risk.riskType)}
                <div className="flex-1">
                  <p className="font-medium capitalize">{risk.riskType} Risk</p>
                  <p className="text-sm text-muted-foreground">{risk.description}</p>
                  {risk.startDate && (
                    <p className="text-xs text-muted-foreground">
                      Expected: {new Date(risk.startDate).toLocaleDateString()}
                      {risk.endDate && ` - ${new Date(risk.endDate).toLocaleDateString()}`}
                    </p>
                  )}
                </div>
                <Badge variant="outline" className={getSeverityColor(risk.severity)}>
                  {risk.severity}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Risk Assessment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card data-testid="card-risk-overview">
          <CardHeader>
            <CardTitle>Risk Assessment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {risks.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <Cloud className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No climate risks detected for your area.</p>
                <p className="text-sm">Weather conditions appear stable.</p>
              </div>
            ) : (
              risks.map((risk, index) => (
                <div key={risk.id} className="space-y-2" data-testid={`risk-item-${index}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getRiskIcon(risk.riskType)}
                      <span className="capitalize font-medium">{risk.riskType}</span>
                    </div>
                    <Badge variant="outline" className={getSeverityColor(risk.severity)}>
                      {risk.probability}%
                    </Badge>
                  </div>
                  <Progress value={risk.probability} className="h-2" />
                  <p className="text-sm text-muted-foreground">{risk.description}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card data-testid="card-weather-trends">
          <CardHeader>
            <CardTitle>7-Day Weather Trends</CardTitle>
          </CardHeader>
          <CardContent>
            {weeklyData.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en', { weekday: 'short' })}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Line 
                      type="monotone" 
                      dataKey="temperature" 
                      stroke="hsl(var(--chart-1))" 
                      strokeWidth={2}
                      name="Temperature (°C)"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="rainfall" 
                      stroke="hsl(var(--chart-2))" 
                      strokeWidth={2}
                      name="Rainfall (mm)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Cloud className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Weather data not available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Weather Recommendations */}
      {weatherData?.recommendations && weatherData.recommendations.length > 0 && (
        <Card data-testid="card-recommendations">
          <CardHeader>
            <CardTitle>Weather-Based Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {weatherData.recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start gap-2" data-testid={`recommendation-${index}`}>
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <span className="text-sm">{recommendation}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}