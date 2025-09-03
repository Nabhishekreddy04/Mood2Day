import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  MapPin, 
  Calendar, 
  Clock, 
  Users, 
  DollarSign,
  UserPlus,
  ExternalLink
} from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function TripCard({ trip, delay = 0, showJoinButton = false, onJoin }) {
  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), "MMM d");
    } catch {
      return dateString;
    }
  };

  const getBudgetRange = () => {
    if (trip.budget_min && trip.budget_max) {
      return `$${trip.budget_min}-${trip.budget_max}`;
    }
    return "Budget TBD";
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onJoin) {
      await onJoin(trip);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="h-full"
    >
      <Link to={createPageUrl(`TripDetails?id=${trip.id}`)} className="h-full block">
        <Card className="group hover:shadow-xl transition-all duration-300 bg-white/90 backdrop-blur-sm border-0 overflow-hidden h-full flex flex-col">
          <div className="h-1 bg-gradient-to-r from-purple-400 to-pink-400"></div>
          
          <CardHeader className="pb-3">
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg group-hover:text-purple-600 transition-colors">
                {trip.title}
              </CardTitle>
              {trip.mood_tags && trip.mood_tags.length > 0 && (
                <Badge variant="outline" className="text-xs">
                  {trip.mood_tags[0]}
                </Badge>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-4 flex-grow">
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
            </div>

            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-500">
                {trip.participants?.length || 0}
                {trip.max_participants && `/${trip.max_participants}`} joined
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Avatar className="w-6 h-6">
                <AvatarFallback className="text-xs bg-gradient-to-r from-blue-400 to-purple-400 text-white">
                  {trip.created_by?.charAt(0)?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-gray-500">
                by {trip.created_by?.split('@')[0] || 'Unknown'}
              </span>
            </div>
          </CardContent>
          <div className="p-4 pt-0">
             {showJoinButton && (
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full hover:bg-purple-50 border-purple-200"
                  onClick={handleJoin}
                >
                  <UserPlus className="w-4 h-4 mr-1" />
                  Join
                </Button>
              )}
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}