
import React, { useState, useEffect } from "react";
import { User, Trip } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  MapPin, 
  Users, 
  Sparkles,
  Zap
} from "lucide-react";
import { motion } from "framer-motion";

import TripPlanningWizard from "../components/dashboard/TripPlanningWizard";
import SurpriseMe from "../components/dashboard/SurpriseMe";
import TripCard from "../components/dashboard/TripCard";

export default function Dashboard() {
  const [currentUser, setCurrentUser] = useState(null);
  const [publicTrips, setPublicTrips] = useState([]);
  const [showWizard, setShowWizard] = useState(false);
  const [showSurprise, setShowSurprise] = useState(false);

  useEffect(() => {
    loadData();
    
    // Listen for trip updates to refresh data
    const handleTripUpdate = () => {
      loadData();
    };
    
    window.addEventListener('tripUpdated', handleTripUpdate);
    return () => window.removeEventListener('tripUpdated', handleTripUpdate);
  }, []);

  const loadData = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      const trips = await Trip.filter({ is_public: true }, "-created_date", 6);
      setPublicTrips(trips);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const handleJoinTrip = async (trip) => {
    try {
      if (!currentUser) {
        alert("Please log in to join a trip!");
        return;
      }
      
      // Check if user is already a participant
      if (trip.participants?.includes(currentUser.id)) {
        alert("You're already part of this trip!");
        return;
      }
      
      // Check if trip is at capacity
      if (trip.max_participants && trip.participants?.length >= trip.max_participants) {
        alert("This trip is already full!");
        return;
      }
      
      const updatedParticipants = [...(trip.participants || []), currentUser.id];
      await Trip.update(trip.id, { participants: updatedParticipants });
      
      // Refresh data and trigger stats update
      loadData();
      window.dispatchEvent(new CustomEvent('tripUpdated'));
      
      alert("Successfully joined the trip!");
    } catch (error) {
      console.error("Error joining trip:", error);
      alert("Error joining trip. Please try again.");
    }
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-teal-600 to-coral-500 bg-clip-text text-transparent mb-4">
            What's your vibe today?
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Tell us how you're feeling, and we'll craft the perfect adventure just for you
          </p>
        </motion.div>

        {/* Quick Action Buttons */}
        {!showWizard && !showSurprise && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex gap-4 justify-center mb-12"
          >
            <Button
              onClick={() => setShowWizard(true)}
              size="lg"
              className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white px-8 py-4"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Plan Adventure
            </Button>
            <Button
              onClick={() => setShowSurprise(true)}
              size="lg"
              variant="outline"
              className="border-purple-300 text-purple-600 hover:bg-purple-50 px-8 py-4"
            >
              <Zap className="w-5 h-5 mr-2" />
              Surprise Me!
            </Button>
          </motion.div>
        )}

        {/* Trip Planning Wizard */}
        {showWizard && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <TripPlanningWizard onComplete={() => setShowWizard(false)} />
          </motion.div>
        )}

        {/* Surprise Me Component */}
        {showSurprise && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-12"
          >
            <SurpriseMe onComplete={() => setShowSurprise(false)} />
          </motion.div>
        )}

        {/* Community Trips */}
        {!showWizard && !showSurprise && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Users className="w-6 h-6 text-teal-600" />
                <h2 className="text-2xl font-bold text-gray-900">Community Adventures</h2>
              </div>
              <button 
                onClick={() => setShowWizard(true)}
                className="text-teal-600 hover:text-teal-700 font-medium flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Plan New Trip
              </button>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publicTrips.map((trip, index) => (
                <TripCard 
                  key={trip.id} 
                  trip={trip} 
                  delay={index * 0.1}
                  showJoinButton={!trip.participants?.includes(currentUser?.id)}
                  onJoin={handleJoinTrip}
                />
              ))}
            </div>

            {publicTrips.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No community trips yet. Be the first to create one!</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
