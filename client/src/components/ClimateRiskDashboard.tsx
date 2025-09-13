import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, Thermometer, Droplets, Cloud, Zap } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';

interface ClimateRisk {
  type: "drought" | "flood" | "heatwave" | "storm";
  severity: "low" | "medium" | "high" | "critical";
  probability: number;
  description: string;
  actionRequired: boolean;
}

interface ClimateData {
  date: string;
  temperature: number;
  rainfall: number;
  humidity: number;
}

interface ClimateRiskDashboardProps {
  risks: ClimateRisk[];
  weeklyData: ClimateData[];
  location: string;
}

export default function ClimateRiskDashboard({ risks, weeklyData, location }: ClimateRiskDashboardProps) {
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
  const overallRiskScore = Math.round(risks.reduce((acc, risk) => acc + risk.probability, 0) / risks.length);

  return (
    <div className="space-y-6" data-testid="dashboard-climate-risk">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" data-testid="text-dashboard-title">Climate Risk Dashboard</h2>
          <p className="text-muted-foreground" data-testid="text-location">{location}</p>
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
              <div key={index} className="flex items-center gap-3 p-3 bg-white rounded-md border border-red-200" 
                   data-testid={`alert-critical-${index}`}>
                {getRiskIcon(risk.type)}
                <div className="flex-1">
                  <p className="font-medium capitalize">{risk.type} Risk</p>
                  <p className="text-sm text-muted-foreground">{risk.description}</p>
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
            {risks.map((risk, index) => (
              <div key={index} className="space-y-2" data-testid={`risk-item-${index}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getRiskIcon(risk.type)}
                    <span className="capitalize font-medium">{risk.type}</span>
                  </div>
                  <Badge variant="outline" className={getSeverityColor(risk.severity)}>
                    {risk.probability}%
                  </Badge>
                </div>
                <Progress value={risk.probability} className="h-2" />
                <p className="text-sm text-muted-foreground">{risk.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card data-testid="card-weather-trends">
          <CardHeader>
            <CardTitle>7-Day Weather Trends</CardTitle>
          </CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}