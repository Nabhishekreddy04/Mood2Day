
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Navigation, Loader2, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

// Helper function moved outside the component for stability and reusability
const getCurrencyForCountry = (country) => {
  const currencyMap = {
    'India': { code: 'INR', symbol: '₹' },
    'United States': { code: 'USD', symbol: '$' },
    'United Kingdom': { code: 'GBP', symbol: '£' },
    'Canada': { code: 'CAD', symbol: 'C$' },
    'Australia': { code: 'AUD', symbol: 'A$' },
    'Germany': { code: 'EUR', symbol: '€' },
    'France': { code: 'EUR', symbol: '€' },
    'Italy': { code: 'EUR', symbol: '€' },
    'Spain': { code: 'EUR', symbol: '€' },
    'Japan': { code: 'JPY', symbol: '¥' },
    'China': { code: 'CNY', symbol: '¥' },
    'South Korea': { code: 'KRW', symbol: '₩' },
    'Singapore': { code: 'SGD', symbol: 'S$' },
    'Thailand': { code: 'THB', symbol: '฿' },
    'Malaysia': { code: 'MYR', symbol: 'RM' },
    'Indonesia': { code: 'IDR', symbol: 'Rp' },
    'Philippines': { code: 'PHP', symbol: '₱' },
    'Vietnam': { code: 'VND', symbol: '₫' },
    'Russia': { code: 'RUB', symbol: '₽' },
    'Brazil': { code: 'BRL', symbol: 'R$' },
    'Mexico': { code: 'MXN', symbol: '$' },
    'Argentina': { code: 'ARS', symbol: '$' },
    'Chile': { code: 'CLP', symbol: '$' },
    'South Africa': { code: 'ZAR', symbol: 'R' },
    'Egypt': { code: 'EGP', symbol: 'E£' },
    'Turkey': { code: 'TRY', symbol: '₺' },
    'Saudi Arabia': { code: 'SAR', symbol: '﷼' },
    'UAE': { code: 'AED', symbol: 'د.إ' },
    'Israel': { code: 'ILS', symbol: '₪' }
  };
  
  return currencyMap[country] || { code: 'USD', symbol: '$' };
};

// Helper function moved outside the component for stability and reusability
const detectCountryFromLocation = (location) => {
  const locationLower = location.toLowerCase();
  if (locationLower.includes('india') || locationLower.includes('mumbai') || locationLower.includes('delhi') || locationLower.includes('bangalore')) return 'India';
  if (locationLower.includes('usa') || locationLower.includes('united states') || locationLower.includes('new york') || locationLower.includes('los angeles')) return 'United States';
  if (locationLower.includes('uk') || locationLower.includes('united kingdom') || locationLower.includes('london') || locationLower.includes('manchester')) return 'United Kingdom';
  if (locationLower.includes('canada') || locationLower.includes('toronto') || locationLower.includes('vancouver')) return 'Canada';
  if (locationLower.includes('australia') || locationLower.includes('sydney') || locationLower.includes('melbourne')) return 'Australia';
  if (locationLower.includes('japan') || locationLower.includes('tokyo') || locationLower.includes('osaka')) return 'Japan';
  return 'United States'; // Default
};

export default function LocationStep({ data, updateData, onNext }) {
  const [isDetecting, setIsDetecting] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [hasCurrentLocation, setHasCurrentLocation] = useState(false);

  useEffect(() => {
    // Added optional chaining for safer access as per outline
    if (data.location?.current) {
      setHasCurrentLocation(true);
    }
  }, [data.location?.current]); // Dependency updated with optional chaining

  const detectCurrentLocation = React.useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      return;
    }

    setIsDetecting(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Reverse geocoding to get location details
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          
          if (response.ok) {
            const locationData = await response.json();
            const country = locationData.countryName;
            const city = locationData.city || locationData.locality;
            
            // Determine currency based on country
            const currencyInfo = getCurrencyForCountry(country);
            
            updateData({
              location: {
                current: `${city}, ${country}`,
                selected: `${city}, ${country}`,
                coordinates: { latitude, longitude },
                country: country,
                city: city
              },
              budget: {
                ...data.budget,
                currency: currencyInfo.code,
                currencySymbol: currencyInfo.symbol
              }
            });
            
            setHasCurrentLocation(true);
          } else {
            throw new Error('Failed to get location details');
          }
        } catch (error) {
          console.error('Error getting location details:', error);
          updateData({
            location: {
              current: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
              selected: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
              coordinates: { latitude, longitude },
              country: '',
              city: ''
            }
          });
          setHasCurrentLocation(true);
        }
        
        setIsDetecting(false);
      },
      (error) => {
        setIsDetecting(false);
        let errorMessage = "Unable to get your location.";
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access was denied. Please enable location permissions.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out.";
            break;
        }
        
        setLocationError(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  }, [updateData, data.budget, setIsDetecting, setLocationError, setHasCurrentLocation]); // Add dependencies for useCallback

  const handleManualLocation = React.useCallback((location) => {
    // Simple country detection from location string
    const country = detectCountryFromLocation(location);
    const currencyInfo = getCurrencyForCountry(country);
    
    updateData({
      location: {
        ...data.location,
        selected: location,
        country: country,
        city: location.split(',')[0]
      },
      budget: {
        ...data.budget,
        currency: currencyInfo.code,
        currencySymbol: currencyInfo.symbol
      }
    });
  }, [updateData, data.location, data.budget]); // Add dependencies for useCallback

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Where are you?</h2>
        <p className="text-gray-600">We'll find activities near your location</p>
      </div>

      {/* Current Location */}
      <Card className="border-2 border-dashed border-teal-200 hover:border-teal-300 transition-colors">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Navigation className="w-6 h-6 text-teal-600" />
              <div>
                <h3 className="font-semibold text-gray-900">Use Current Location</h3>
                <p className="text-sm text-gray-500">We'll detect your precise location automatically</p>
                {hasCurrentLocation && (
                  <div className="flex items-center gap-2 mt-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600 font-medium">
                      {data.location.current}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            <Button
              onClick={detectCurrentLocation}
              disabled={isDetecting}
              className="bg-teal-500 hover:bg-teal-600 text-white"
            >
              {isDetecting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Detecting...
                </>
              ) : (
                <>
                  <MapPin className="w-4 h-4 mr-2" />
                  {hasCurrentLocation ? 'Update Location' : 'Detect Location'}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {locationError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-lg p-4"
        >
          <p className="text-red-600 text-sm">{locationError}</p>
        </motion.div>
      )}

      {/* OR Divider */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-gray-200"></div>
        <span className="text-gray-500 font-medium">OR</span>
        <div className="flex-1 h-px bg-gray-200"></div>
      </div>

      {/* Manual Location */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Enter Location Manually</h3>
        <Input
          placeholder="e.g., New York City, NY or Mumbai, India"
          value={data.location.selected}
          onChange={(e) => handleManualLocation(e.target.value)}
          className="text-lg border-gray-300 focus:border-teal-400 focus:ring-teal-400"
        />
        <p className="text-sm text-gray-500 mt-2">
          Include city and country for better currency detection
        </p>
      </div>

      {/* Currency Detection Display */}
      {(data.budget.currency !== 'USD' || data.location.country) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-teal-50 to-coral-50 p-4 rounded-lg border border-teal-200"
        >
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-teal-600" />
            <span className="text-sm font-medium">
              Detected: {data.location.country || 'Location'} • Currency: {data.budget.currencySymbol} {data.budget.currency}
            </span>
          </div>
        </motion.div>
      )}

      {/* Continue Button */}
      <div className="text-center">
        <Button
          onClick={onNext}
          disabled={!data.location.selected.trim()}
          size="lg"
          className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white px-8"
        >
          Continue to Budget
        </Button>
      </div>
    </div>
  );
}
