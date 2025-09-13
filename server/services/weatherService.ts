// Weather service to integrate with real weather APIs and calculate climate risks
import { storage } from "../storage";
import type { InsertClimateData, InsertClimateRisk } from "@shared/schema";

// For demo purposes, we'll simulate weather API data
// In production, this would integrate with services like OpenWeather API, IMD, etc.

interface WeatherAPIResponse {
  location: string;
  temperature: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  pressure: number;
  condition: string;
  forecast: Array<{
    date: string;
    temperature: number;
    rainfall: number;
    humidity: number;
  }>;
}

interface ClimateRiskAssessment {
  riskType: "drought" | "flood" | "heatwave" | "storm";
  severity: "low" | "medium" | "high" | "critical";
  probability: number;
  description: string;
  actionRequired: boolean;
  startDate?: Date;
  endDate?: Date;
}

class WeatherService {
  
  // Simulate fetching weather data from external API
  // TODO: Replace with real weather API integration (OpenWeather, IMD API, etc.)
  async fetchCurrentWeather(location: string): Promise<WeatherAPIResponse> {
    console.log(`Fetching weather for ${location}`);
    
    // Simulated weather data with some randomization for demo
    const baseTemp = 28;
    const tempVariation = Math.random() * 10 - 5; // -5 to +5 degrees
    const temperature = Math.round((baseTemp + tempVariation) * 100) / 100;
    
    const baseHumidity = 70;
    const humidityVariation = Math.random() * 30 - 15; // -15 to +15%
    const humidity = Math.max(20, Math.min(95, baseHumidity + humidityVariation));
    
    const rainfall = Math.random() * 20; // 0-20mm
    const windSpeed = Math.random() * 25 + 5; // 5-30 km/h
    const pressure = 1013 + (Math.random() * 30 - 15); // 998-1028 hPa
    
    // Determine weather condition based on data
    let condition = "sunny";
    if (rainfall > 10) condition = "rainy";
    else if (humidity > 85) condition = "cloudy";
    else if (temperature > 35) condition = "sunny";
    else if (windSpeed > 20) condition = "stormy";
    
    // Generate 7-day forecast
    const forecast = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() + i);
      
      return {
        date: date.toISOString().split('T')[0],
        temperature: temperature + (Math.random() * 6 - 3),
        rainfall: Math.random() * 15,
        humidity: humidity + (Math.random() * 20 - 10)
      };
    });
    
    return {
      location,
      temperature,
      humidity: Math.round(humidity),
      rainfall: Math.round(rainfall * 100) / 100,
      windSpeed: Math.round(windSpeed * 100) / 100,
      pressure: Math.round(pressure * 100) / 100,
      condition,
      forecast
    };
  }

  // Store weather data in database
  async storeWeatherData(weatherData: WeatherAPIResponse): Promise<void> {
    const climateData: InsertClimateData = {
      location: weatherData.location,
      temperature: weatherData.temperature.toString(),
      humidity: weatherData.humidity.toString(),
      rainfall: weatherData.rainfall.toString(),
      windSpeed: weatherData.windSpeed.toString(),
      pressure: weatherData.pressure.toString(),
      weatherCondition: weatherData.condition,
    };

    await storage.insertClimateData(climateData);
  }

  // Calculate climate risks based on weather data and forecasts
  calculateClimateRisks(weatherData: WeatherAPIResponse, userLocation: string): ClimateRiskAssessment[] {
    const risks: ClimateRiskAssessment[] = [];
    
    // Drought Risk Assessment
    const avgRainfall = weatherData.forecast.reduce((sum, day) => sum + day.rainfall, 0) / 7;
    if (avgRainfall < 2 && weatherData.humidity < 50) {
      risks.push({
        riskType: "drought",
        severity: avgRainfall < 0.5 ? "critical" : avgRainfall < 1 ? "high" : "medium",
        probability: Math.min(95, 60 + (5 - avgRainfall) * 10),
        description: `Low rainfall expected (${avgRainfall.toFixed(1)}mm avg). Consider drought-resistant crops and water conservation.`,
        actionRequired: avgRainfall < 1,
        startDate: new Date(),
        endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 2 weeks
      });
    }

    // Flood Risk Assessment
    const maxRainfall = Math.max(...weatherData.forecast.map(day => day.rainfall));
    if (maxRainfall > 10 || avgRainfall > 8) {
      risks.push({
        riskType: "flood",
        severity: maxRainfall > 20 ? "critical" : maxRainfall > 15 ? "high" : "medium",
        probability: Math.min(90, 30 + maxRainfall * 3),
        description: `Heavy rainfall expected (max ${maxRainfall.toFixed(1)}mm). Prepare drainage and protect crops.`,
        actionRequired: maxRainfall > 15,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 1 week
      });
    }

    // Heatwave Risk Assessment
    const maxTemp = Math.max(...weatherData.forecast.map(day => day.temperature));
    const avgTemp = weatherData.forecast.reduce((sum, day) => sum + day.temperature, 0) / 7;
    if (maxTemp > 38 || avgTemp > 35) {
      risks.push({
        riskType: "heatwave",
        severity: maxTemp > 45 ? "critical" : maxTemp > 42 ? "high" : "medium",
        probability: Math.min(85, 40 + (maxTemp - 35) * 5),
        description: `High temperatures expected (max ${maxTemp.toFixed(1)}°C). Increase irrigation and provide crop shade.`,
        actionRequired: maxTemp > 42,
        startDate: new Date(),
        endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000) // 10 days
      });
    }

    // Storm Risk Assessment
    if (weatherData.windSpeed > 25 || weatherData.condition === "stormy") {
      risks.push({
        riskType: "storm",
        severity: weatherData.windSpeed > 40 ? "critical" : weatherData.windSpeed > 30 ? "high" : "medium",
        probability: Math.min(75, 20 + weatherData.windSpeed),
        description: `Strong winds expected (${weatherData.windSpeed.toFixed(1)} km/h). Secure crops and equipment.`,
        actionRequired: weatherData.windSpeed > 30,
        startDate: new Date(),
        endDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days
      });
    }

    return risks;
  }

  // Store climate risks in database
  async storeClimateRisks(risks: ClimateRiskAssessment[], userId: string, location: string): Promise<void> {
    for (const risk of risks) {
      const climateRisk: InsertClimateRisk = {
        userId,
        location,
        riskType: risk.riskType,
        severity: risk.severity,
        probability: risk.probability,
        description: risk.description,
        actionRequired: risk.actionRequired,
        startDate: risk.startDate,
        endDate: risk.endDate,
      };

      await storage.insertClimateRisk(climateRisk);
    }
  }

  // Main function to update weather and risk data for a location
  async updateLocationWeatherRisks(location: string, userId?: string): Promise<{
    weather: WeatherAPIResponse;
    risks: ClimateRiskAssessment[];
  }> {
    try {
      // Fetch current weather
      const weatherData = await this.fetchCurrentWeather(location);
      
      // Store weather data
      await this.storeWeatherData(weatherData);
      
      // Calculate climate risks
      const risks = this.calculateClimateRisks(weatherData, location);
      
      // Store risks if user ID provided
      if (userId && risks.length > 0) {
        await this.storeClimateRisks(risks, userId, location);
      }
      
      console.log(`Weather and risk assessment completed for ${location}:`, {
        temperature: weatherData.temperature,
        risksFound: risks.length,
        highRisks: risks.filter(r => r.severity === 'high' || r.severity === 'critical').length
      });
      
      return { weather: weatherData, risks };
      
    } catch (error) {
      console.error('Error updating weather and risks:', error);
      throw new Error(`Failed to update weather data for ${location}`);
    }
  }

  // Get weather recommendations based on current conditions
  getWeatherRecommendations(weatherData: WeatherAPIResponse): string[] {
    const recommendations: string[] = [];
    
    if (weatherData.temperature > 35) {
      recommendations.push("Increase irrigation frequency due to high temperatures");
      recommendations.push("Consider providing shade for sensitive crops");
    }
    
    if (weatherData.humidity < 40) {
      recommendations.push("Monitor soil moisture levels closely");
      recommendations.push("Consider mulching to retain soil moisture");
    }
    
    if (weatherData.rainfall > 10) {
      recommendations.push("Ensure proper drainage in fields");
      recommendations.push("Avoid heavy machinery on wet soil");
    }
    
    if (weatherData.windSpeed > 20) {
      recommendations.push("Secure greenhouse structures and equipment");
      recommendations.push("Avoid spraying pesticides/fertilizers in windy conditions");
    }
    
    if (recommendations.length === 0) {
      recommendations.push("Weather conditions are favorable for farming activities");
    }
    
    return recommendations;
  }
}

export const weatherService = new WeatherService();