
import React, { useState, useEffect } from "react";
import { Trip, User } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  Calendar, 
  Clock, 
  Users, 
  DollarSign,
  Plus,
  Share2,
  Edit,
  Trash2,
  ExternalLink
} from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function MyTrips() {
  const [currentUser, setCurrentUser] = useState(null);
  const [myTrips, setMyTrips] = useState([]);
  const [participatingTrips, setParticipatingTrips] = useState([]);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      // Load trips created by user
      const createdTrips = await Trip.filter({ created_by: user.email });
      setMyTrips(createdTrips);
      
      // Load trips user is participating in
      const allTrips = await Trip.list();
      const participatingInTrips = allTrips.filter(trip => 
        trip.participants?.includes(user.id) && trip.created_by !== user.email
      );
      setParticipatingTrips(participatingInTrips);
    } catch (error) {
      console.error("Error loading trips:", error);
    }
  };

  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), "MMM d, yyyy");
    } catch {
      return dateString;
    }
  };

  const getBudgetRange = (trip) => {
    if (trip.budget_min && trip.budget_max) {
      return `$${trip.budget_min}-${trip.budget_max}`;
    }
    return "Budget TBD";
  };

  const shareTrip = async (trip) => {
    const shareUrl = `${window.location.origin}${createPageUrl(`TripDetails?id=${trip.id}`)}`;
    try {
      await navigator.share({
        title: trip.title,
        text: trip.description,
        url: shareUrl
      });
    } catch (error) {
      // Fallback to copying to clipboard
      navigator.clipboard.writeText(shareUrl);
      alert('Trip link copied to clipboard!');
    }
  };

  const joinTrip = async (trip) => {
    try {
      if (!currentUser) {
        console.warn("No current user to join the trip.");
        return;
      }
      
      const updatedParticipants = [...(trip.participants || []), currentUser.id];
      await Trip.update(trip.id, { participants: updatedParticipants });
      
      // Reload trips to update the UI
      loadTrips();
      
      // Trigger a layout refresh to update stats
      window.dispatchEvent(new CustomEvent('tripUpdated'));
    } catch (error) {
      console.error("Error joining trip:", error);
    }
  };

  const TripCard = ({ trip, delay = 0, showActions = true }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card className="group hover:shadow-xl transition-all duration-300 bg-white/90 backdrop-blur-sm border-0 overflow-hidden flex flex-col h-full">
        <Link to={createPageUrl(`TripDetails?id=${trip.id}`)} className="flex-grow">
          <div className="h-1 bg-gradient-to-r from-teal-400 to-coral-400"></div>
          
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg group-hover:text-teal-600 transition-colors">
                {trip.title}
              </CardTitle>
              <div className="flex gap-1">
                {trip.mood_tags && trip.mood_tags.length > 0 && (
                  <Badge variant="outline" className="text-xs">
                    {trip.mood_tags[0]}
                  </Badge>
                )}
                {!trip.is_public && (
                  <Badge variant="outline" className="text-xs bg-gray-100">
                    Private
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {trip.description && (
              <p className="text-gray-600 text-sm line-clamp-2">
                {trip.description}
              </p>
            )}

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <MapPin className="w-4 h-4" />
                <span>{trip.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(trip.date)}</span>
              </div>
              {trip.duration_hours && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>{trip.duration_hours} hours</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">
                {trip.participants?.length || 0}
                {trip.max_participants && `/${trip.max_participants}`} joined
              </span>
            </div>

          </CardContent>
        </Link>
        <div className="p-4 pt-0 mt-auto">
          {showActions && (
            <div className="flex gap-2 border-t pt-3">
              <Link to={createPageUrl(`TripDetails?id=${trip.id}`)} className="flex-1">
                 <Button 
                    variant="outline"
                    className="w-full"
                  >
                    <ExternalLink className="w-3 h-3 mr-2" />
                    View Details
                  </Button>
              </Link>
              <Button 
                size="icon" 
                variant="ghost" 
                onClick={(e) => { e.stopPropagation(); shareTrip(trip); }}
                className="text-gray-400 hover:text-blue-500"
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-coral-500 bg-clip-text text-transparent mb-2">
              My Adventures
            </h1>
            <p className="text-gray-600">Manage your trips and explore new destinations</p>
          </div>
          
          <Link to={createPageUrl("CreateTrip")}>
            <Button className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white">
              <Plus className="w-5 h-5 mr-2" />
              Plan New Trip
            </Button>
          </Link>
        </motion.div>

        <Tabs defaultValue="created" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="created" className="flex items-center gap-2">
              <Edit className="w-4 h-4" />
              My Trips ({myTrips.length})
            </TabsTrigger>
            <TabsTrigger value="participating" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Participating ({participatingTrips.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="created">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myTrips.map((trip, index) => (
                <TripCard key={trip.id} trip={trip} delay={index * 0.1} />
              ))}
            </div>
            
            {myTrips.length === 0 && (
              <div className="text-center py-12">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">You haven't planned any trips yet</p>
                <Link to={createPageUrl("CreateTrip")}>
                  <Button className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white">
                    <Plus className="w-5 h-5 mr-2" />
                    Plan Your First Trip
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>

          <TabsContent value="participating">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {participatingTrips.map((trip, index) => (
                <TripCard key={trip.id} trip={trip} delay={index * 0.1} showActions={false} />
              ))}
            </div>
            
            {participatingTrips.length === 0 && (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">You're not participating in any trips yet</p>
                <Link to={createPageUrl("Community")}>
                  <Button variant="outline">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Explore Community Trips
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
