import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Users,
  Heart,
  Share2,
  Calendar
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function RecommendationCard({ recommendation, delay = 0 }) {
  const getBudgetColor = (cost) => {
    if (cost < 25) return "bg-green-100 text-green-800";
    if (cost < 100) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getDurationBadge = (hours) => {
    if (hours < 2) return "Quick";
    if (hours < 5) return "Half Day";
    return "Full Day";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card className="group hover:shadow-xl transition-all duration-300 bg-white/90 backdrop-blur-sm border-0 overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-teal-400 to-coral-400"></div>
        
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start mb-2">
            <CardTitle className="text-lg group-hover:text-teal-600 transition-colors">
              {recommendation.title}
            </CardTitle>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="w-8 h-8 text-gray-400 hover:text-red-500">
                <Heart className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" className="w-8 h-8 text-gray-400 hover:text-blue-500">
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-xs">
              {recommendation.mood_match}
            </Badge>
            <Badge variant="outline" className={`text-xs ${getBudgetColor(recommendation.estimated_cost)}`}>
              ${recommendation.estimated_cost}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {getDurationBadge(recommendation.duration_hours)}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-gray-600 text-sm leading-relaxed">
            {recommendation.description}
          </p>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <MapPin className="w-4 h-4" />
              <span>{recommendation.location}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>{recommendation.best_time} • {recommendation.duration_hours}h</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Users className="w-4 h-4" />
              <span>{recommendation.solo_or_group}</span>
            </div>
          </div>

          {recommendation.tips && recommendation.tips.length > 0 && (
            <div className="bg-teal-50 p-3 rounded-lg">
              <p className="text-xs font-medium text-teal-800 mb-1">Pro Tips:</p>
              <ul className="text-xs text-teal-700 space-y-1">
                {recommendation.tips.slice(0, 2).map((tip, index) => (
                  <li key={index}>• {tip}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex gap-2">
            <Link to={createPageUrl("CreateTrip")} className="flex-1">
              <Button 
                className="w-full bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white"
                size="sm"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Plan This Trip
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}