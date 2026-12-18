/**
 * Weather & soil service (Phase 2 — not yet connected).
 *
 * Intended provider: Open-Meteo (free, no API key required).
 * This file defines the contract the dashboard widget will use. No fake
 * data is ever returned — callers must handle the null "not connected"
 * state and label it clearly in the UI.
 */

export interface WeatherSnapshot {
  location: string
  temperatureC: number
  humidityPct: number
  rainfallForecastMm: number
  soilMoisturePct: number | null
  updatedAt: string
}

export const weatherAvailable = false

export async function getWeatherSnapshot(
  _lat: number,
  _lon: number
): Promise<WeatherSnapshot | null> {
  if (!weatherAvailable) return null
  // Future implementation:
  // const res = await fetch(
  //   `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,soil_moisture&daily=precipitation_sum`
  // )
  // ...validate response shape, map to WeatherSnapshot
  return null
}
