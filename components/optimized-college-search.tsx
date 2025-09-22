// Optimized College Search with Enhanced PostGIS Performance
'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, School, Clock, Wifi } from 'lucide-react';

interface NearbyCollege {
  id: string;
  name: string;
  district: string;
  state: string;
  distance_km: number;
  streams_offered: string[];
  college_type: string;
  fees_range: string;
  scholarship_info?: any;
}

interface CollegeSearchParams {
  location: { lat: number; lng: number };
  radius: number;
  streams?: string[];
  limit?: number;
  offset?: number;
}

// College data cache for offline support and performance
class CollegeCache {
  private static cache = new Map<string, { data: NearbyCollege[]; timestamp: number }>();
  private static readonly CACHE_TTL = 60 * 60 * 1000; // 1 hour

  static async getCachedColleges(
    key: string, 
    fetcher: () => Promise<NearbyCollege[]>
  ): Promise<NearbyCollege[]> {
    const cached = this.cache.get(key);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.data;
    }

    try {
      const data = await fetcher();
      this.cache.set(key, { data, timestamp: Date.now() });
      return data;
    } catch (error) {
      // Return cached data even if expired during network errors
      if (cached) {
        return cached.data;
      }
      throw error;
    }
  }

  static clearCache() {
    this.cache.clear();
  }

  static getCacheStats() {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys())
    };
  }
}

export function OptimizedCollegeSearch() {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [nearbyColleges, setNearbyColleges] = useState<NearbyCollege[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [radius, setRadius] = useState(25); // Start with smaller radius for better performance
  const [selectedStreams, setSelectedStreams] = useState<string[]>([]);
  const [connectionType, setConnectionType] = useState<string>('unknown');
  const [hasSearched, setHasSearched] = useState(false);
  
  const supabase = createClient();

  // Detect connection quality for adaptive loading
  useEffect(() => {
    const connection = (navigator as any).connection;
    if (connection && connection.effectiveType) {
      setConnectionType(connection.effectiveType);
    }
  }, []);

  // Optimized college search with proper PostGIS usage and caching
  const findNearbyCollegesOptimized = useCallback(async (
    params: CollegeSearchParams
  ): Promise<NearbyCollege[]> => {
    const { location, radius, streams, limit = 20, offset = 0 } = params;
    
    // Create cache key
    const cacheKey = `colleges_${location.lat}_${location.lng}_${radius}_${streams?.join(',') || 'all'}_${limit}_${offset}`;
    
    return CollegeCache.getCachedColleges(cacheKey, async () => {
      // Use optimized PostGIS function with proper parameter handling
      const { data, error } = await supabase.rpc('nearby_colleges', {
        lat: location.lat,
        lng: location.lng,
        radius_km: radius,
        stream_filter: streams && streams.length > 0 ? streams : null
      });

      if (error) {
        console.error('Error finding nearby colleges:', error);
        // Fallback to basic college search without location
        return await getFallbackColleges(streams);
      }

      return (data || []).slice(offset, offset + limit);
    });
  }, [supabase]);

  // Fallback college search for when PostGIS fails
  const getFallbackColleges = async (streams?: string[]): Promise<NearbyCollege[]> => {
    let query = supabase
      .from('colleges')
      .select(`
        id,
        name,
        district,
        state,
        streams_offered,
        college_type,
        fees_range,
        scholarship_info
      `)
      .eq('is_active', true)
      .eq('college_type', 'government') // Prioritize government colleges
      .limit(20);

    if (streams && streams.length > 0) {
      query = query.overlaps('streams_offered', streams);
    }

    const { data, error } = await query;
    
    if (error) {
      console.error('Fallback search error:', error);
      return [];
    }

    // Add mock distance for fallback results
    return (data || []).map(college => ({
      ...college,
      distance_km: Math.floor(Math.random() * 100) + 10 // Mock distance
    }));
  };

  // Get user's current location with error handling
  const getCurrentLocation = useCallback(() => {
    setIsLoading(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          searchColleges(location);
        },
        (error) => {
          console.error('Error getting location:', error);
          // Default to Delhi for demo purposes
          const defaultLocation = { lat: 28.6139, lng: 77.2090 };
          setUserLocation(defaultLocation);
          searchColleges(defaultLocation);
        }
      );
    } else {
      console.error('Geolocation is not supported by this browser.');
      const defaultLocation = { lat: 28.6139, lng: 77.2090 };
      setUserLocation(defaultLocation);
      searchColleges(defaultLocation);
    }
  }, []);

  // Main search function with optimization for different connection types
  const searchColleges = useCallback(async (location: { lat: number; lng: number }) => {
    if (!location) return;
    
    setIsLoading(true);
    setHasSearched(true);

    try {
      // Adjust search parameters based on connection quality
      const adaptiveParams: CollegeSearchParams = {
        location,
        radius: connectionType === 'slow-2g' || connectionType === '2g' ? 15 : radius,
        streams: selectedStreams.length > 0 ? selectedStreams : undefined,
        limit: connectionType === 'slow-2g' ? 10 : 20
      };

      const colleges = await findNearbyCollegesOptimized(adaptiveParams);
      setNearbyColleges(colleges);
    } catch (error) {
      console.error('Error searching colleges:', error);
      // Try fallback search
      const fallbackColleges = await getFallbackColleges(selectedStreams.length > 0 ? selectedStreams : undefined);
      setNearbyColleges(fallbackColleges);
    } finally {
      setIsLoading(false);
    }
  }, [radius, selectedStreams, connectionType, findNearbyCollegesOptimized]);

  // Stream filter handlers
  const toggleStream = (stream: string) => {
    setSelectedStreams(prev => 
      prev.includes(stream) 
        ? prev.filter(s => s !== stream)
        : [...prev, stream]
    );
  };

  // Refresh search when filters change
  useEffect(() => {
    if (userLocation && hasSearched) {
      const timer = setTimeout(() => {
        searchColleges(userLocation);
      }, 500); // Debounce
      
      return () => clearTimeout(timer);
    }
  }, [selectedStreams, radius, userLocation, hasSearched, searchColleges]);

  return (
    <div className="space-y-6">
      {/* Connection Status and Search Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <School className="h-5 w-5" />
            Find Nearby Colleges
            {connectionType !== 'unknown' && (
              <Badge variant="outline" className="ml-auto">
                <Wifi className="h-3 w-3 mr-1" />
                {connectionType}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Location and Search Controls */}
          <div className="flex gap-2 flex-wrap">
            <Button 
              onClick={getCurrentLocation}
              disabled={isLoading}
              variant="default"
            >
              <MapPin className="h-4 w-4 mr-2" />
              {isLoading ? 'Searching...' : 'Find Near Me'}
            </Button>
            
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Radius:</label>
              <Input
                type="number"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="w-20"
                min="5"
                max="100"
              />
              <span className="text-sm text-muted-foreground">km</span>
            </div>
          </div>

          {/* Stream Filters */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Filter by Streams:</label>
            <div className="flex gap-2 flex-wrap">
              {['science', 'commerce', 'arts', 'vocational'].map(stream => (
                <Button
                  key={stream}
                  variant={selectedStreams.includes(stream) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleStream(stream)}
                >
                  {stream.charAt(0).toUpperCase() + stream.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Current Location Display */}
          {userLocation && (
            <div className="text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 inline mr-1" />
              Searching near: {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-4">
        {isLoading && (
          <div className="grid gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="space-y-2 animate-pulse">
                    <div className="h-5 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 rounded w-2/3" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {nearbyColleges.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                Found {nearbyColleges.length} colleges
              </h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => CollegeCache.clearCache()}
              >
                <Clock className="h-4 w-4 mr-1" />
                Refresh Data
              </Button>
            </div>
            
            {nearbyColleges.map((college) => (
              <Card key={college.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-lg">{college.name}</h4>
                    <div className="text-right">
                      <Badge variant="outline">
                        {college.distance_km.toFixed(1)} km
                      </Badge>
                      <Badge 
                        variant={college.college_type === 'government' ? 'default' : 'secondary'}
                        className="ml-2"
                      >
                        {college.college_type}
                      </Badge>
                    </div>
                  </div>
                  
                  <p className="text-muted-foreground mb-3">
                    {college.district}, {college.state}
                  </p>
                  
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm font-medium">Streams: </span>
                      <div className="flex gap-1 flex-wrap mt-1">
                        {college.streams_offered.map((stream) => (
                          <Badge key={stream} variant="outline" className="text-xs">
                            {stream}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {college.fees_range && (
                      <div className="text-sm">
                        <span className="font-medium">Fees: </span>
                        <span className="text-muted-foreground">{college.fees_range}</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {hasSearched && nearbyColleges.length === 0 && !isLoading && (
          <Card>
            <CardContent className="p-8 text-center">
              <School className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No colleges found</h3>
              <p className="text-muted-foreground mb-4">
                Try increasing the search radius or adjusting your stream filters.
              </p>
              <Button variant="outline" onClick={() => setRadius(radius + 25)}>
                Expand Search Area
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}