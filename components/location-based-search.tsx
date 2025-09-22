// ✅ PostGIS location-based queries
// Reference: https://supabase.com/docs/guides/database/extensions/postgis
'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface NearbyCollege {
  id: number
  name: string
  lat: number
  lng: number
  distance_km: number
  address: string | null
  city: string | null
  state: string | null
}

interface LocationSearchProps {
  onLocationSelect?: (lat: number, lng: number) => void
}

export function LocationBasedCollegeSearch({ onLocationSelect }: LocationSearchProps) {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [nearbyColleges, setNearbyColleges] = useState<NearbyCollege[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [radius, setRadius] = useState(50) // km
  const [customLocation, setCustomLocation] = useState({ lat: '', lng: '' })
  const supabase = createClient()

  // Get user's current location
  const getCurrentLocation = () => {
    setIsLoading(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }
          setUserLocation(location)
          findNearbyColleges(location.lat, location.lng, radius)
          onLocationSelect?.(location.lat, location.lng)
        },
        (error) => {
          console.error('Error getting location:', error)
          setIsLoading(false)
          // Default to a location in India (Delhi) if geolocation fails
          const defaultLocation = { lat: 28.6139, lng: 77.2090 }
          setUserLocation(defaultLocation)
          findNearbyColleges(defaultLocation.lat, defaultLocation.lng, radius)
        }
      )
    } else {
      console.error('Geolocation is not supported by this browser.')
      setIsLoading(false)
    }
  }

  // Find nearby colleges using PostGIS function
  const findNearbyColleges = async (lat: number, lng: number, radiusKm: number) => {
    setIsLoading(true)
    try {
      // ✅ Using PostGIS function for efficient location queries
      // Reference: https://supabase.com/docs/guides/database/extensions/postgis
      const { data, error } = await supabase
        .rpc('nearby_colleges', {
          lat: lat,
          lng: lng,
          radius_km: radiusKm
        })

      if (error) {
        console.error('Error finding nearby colleges:', error)
      } else {
        setNearbyColleges(data || [])
      }
    } catch (error) {
      console.error('Error finding nearby colleges:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Search colleges in custom location
  const searchCustomLocation = () => {
    const lat = parseFloat(customLocation.lat)
    const lng = parseFloat(customLocation.lng)
    
    if (isNaN(lat) || isNaN(lng)) {
      alert('Please enter valid latitude and longitude values')
      return
    }

    setUserLocation({ lat, lng })
    findNearbyColleges(lat, lng, radius)
    onLocationSelect?.(lat, lng)
  }

  // Update radius and re-search
  const updateRadius = (newRadius: number) => {
    setRadius(newRadius)
    if (userLocation) {
      findNearbyColleges(userLocation.lat, userLocation.lng, newRadius)
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>🗺️</span>
            <span>Find Nearby Colleges</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Location Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Button 
                onClick={getCurrentLocation}
                disabled={isLoading}
                className="w-full"
              >
                📍 Use My Current Location
              </Button>
            </div>
            <div className="flex space-x-2">
              <Input
                placeholder="Latitude"
                value={customLocation.lat}
                onChange={(e) => setCustomLocation(prev => ({ ...prev, lat: e.target.value }))}
              />
              <Input
                placeholder="Longitude"
                value={customLocation.lng}
                onChange={(e) => setCustomLocation(prev => ({ ...prev, lng: e.target.value }))}
              />
              <Button onClick={searchCustomLocation} disabled={isLoading}>
                Search
              </Button>
            </div>
          </div>

          {/* Radius Control */}
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium">Search Radius:</label>
            <Input
              type="number"
              value={radius}
              onChange={(e) => updateRadius(parseInt(e.target.value) || 50)}
              className="w-20"
              min="1"
              max="500"
            />
            <span className="text-sm text-muted-foreground">km</span>
          </div>

          {/* Current Location Display */}
          {userLocation && (
            <div className="text-sm text-muted-foreground">
              Current search location: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2">Finding nearby colleges...</span>
        </div>
      )}

      {/* Results */}
      {!isLoading && nearbyColleges.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-4">
            Found {nearbyColleges.length} colleges within {radius}km
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {nearbyColleges.map((college) => (
              <Card key={college.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-lg mb-2">{college.name}</h4>
                  
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <span>📍</span>
                      <span className="ml-1">
                        {college.distance_km.toFixed(1)} km away
                      </span>
                    </div>
                    
                    {college.city && college.state && (
                      <div className="flex items-center">
                        <span>🏙️</span>
                        <span className="ml-1">{college.city}, {college.state}</span>
                      </div>
                    )}
                    
                    {college.address && (
                      <div className="flex items-start">
                        <span>📧</span>
                        <span className="ml-1 text-xs">{college.address}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center">
                      <span>📌</span>
                      <span className="ml-1 text-xs">
                        {college.lat.toFixed(4)}, {college.lng.toFixed(4)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* No Results */}
      {!isLoading && nearbyColleges.length === 0 && userLocation && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">
              No colleges found within {radius}km of your location.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Try increasing the search radius or searching a different location.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Sample Locations for Testing */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Search Locations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {[
              { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
              { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
              { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
              { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
              { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
              { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
              { name: 'Pune', lat: 18.5204, lng: 73.8567 },
              { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
            ].map((city) => (
              <Button
                key={city.name}
                variant="outline"
                size="sm"
                onClick={() => {
                  setUserLocation({ lat: city.lat, lng: city.lng })
                  findNearbyColleges(city.lat, city.lng, radius)
                  onLocationSelect?.(city.lat, city.lng)
                }}
                disabled={isLoading}
              >
                {city.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}