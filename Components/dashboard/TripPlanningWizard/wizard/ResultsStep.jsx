import React, { useState, useEffect, useCallback } from "react";
import { InvokeLLM } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles,
  RefreshCw,
  Heart,
  Share2,
  Calendar,
  Leaf,
  Clock,
  Users,
  Star,
  MapPin,
  DollarSign
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function ResultsStep({ data, updateData, onComplete }) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const generateRecommendations = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const budgetText = data.budget.max 
        ? `${data.budget.currencySymbol}${data.budget.min} - ${data.budget.currencySymbol}${data.budget.max}` 
        : `${data.budget.currencySymbol}${data.budget.min} - no limit`;
      
      let prompt = `Create 3 personalized activity recommendations based on these preferences:
      
      Mood: ${data.mood} ${data.moodEmoji}
      Location: ${data.location.selected}
      Budget: ${budgetText} (${data.budget.currency})
      Date & Duration: ${data.timing.date}, ${data.timing.duration} hours starting around ${data.timing.startTime || 'any time'}
      Group: ${data.style.groupSize} • Activity Type: ${data.style.type}
      Interests: ${data.style.interests?.join(', ') || 'general'}`;
      
      // Add eco-friendly requirements only if selected
      if (data.isEcoFriendly) {
        prompt += `\n\nIMPORTANT: This user specifically wants ECO-FRIENDLY activities. Prioritize:
        - Walking, cycling, public transport
        - Local/sustainable businesses 
        - Parks, gardens, nature spots
        - Zero-waste activities
        - Environmental education
        - Green spaces and outdoor activities`;
      }
      
      prompt += `\n\nProvide detailed recommendations with specific locations, costs, travel times, and ratings.`;

      const response_json_schema = {
        type: "object",
        properties: {
          recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                total_cost: { type: "number" },
                total_duration: { type: "number" },
                best_for: { type: "string" },
                eco_score: { type: "number" },
                itinerary: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      time: { type: "string" },
                      activity: { type: "string" },
                      location: { type: "string" },
                      address: { type: "string" },
                      cost: { type: "number" },
                      travel_mode: { type: "string" },
                      travel_time: { type: "string" },
                      distance: { type: "string" },
                      is_eco_friendly: { type: "boolean" },
                      rating: { type: "number" },
                      notes: { type: "string" }
                    }
                  }
                },
                pro_tips: {
                  type: "array",
                  items: { type: "string" }
                }
              }
            }
          }
        }
      };

      const result = await InvokeLLM({
        prompt,
        add_context_from_internet: true,
        response_json_schema
      });

      updateData({ recommendations: result.recommendations || [] });
    } catch (err) {
      console.error("Error generating recommendations:", err);
      setError("Sorry, I couldn't generate recommendations at the moment. Please try again.");
    }
    
    setIsLoading(false);
  }, [data, updateData]);

  useEffect(() => {
    if (data.recommendations.length === 0) {
      generateRecommendations();
    } else {
      setIsLoading(false);
    }
  }, [generateRecommendations, data.recommendations.length]);

  if (isLoading) {
    return (
      <div className="text-center py-16">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <Sparkles className="w-16 h-16 text-primary-500 mx-auto animate-spin" />
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Crafting your perfect {data.isEcoFriendly ? 'eco-friendly ' : ''}adventure...
            </h3>
            <p className="text-gray-600">
              Finding {data.isEcoFriendly ? 'sustainable ' : ''}spots in {data.location.selected}, checking reviews & weather
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16 space-y-4">
        <h3 className="text-2xl font-bold text-red-600">Oops! Something went wrong.</h3>
        <p className="text-gray-700">{error}</p>
        <Button
          onClick={generateRecommendations}
          variant="outline"
          className="flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Your {data.isEcoFriendly ? 'Eco-Friendly ' : ''}Adventures
          </h2>
          <p className="text-gray-600">
            {data.isEcoFriendly ? 'Sustainable recommendations' : 'Personalized recommendations'} tailored for you
          </p>
          <Button
            onClick={generateRecommendations}
            variant="outline"
            className="flex items-center gap-2 mt-4"
          >
            <RefreshCw className="w-4 h-4" />
            Generate New Options
          </Button>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {data.recommendations.map((rec, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="group hover:shadow-2xl transition-all duration-300 bg-white/90 backdrop-blur-sm border-0 overflow-hidden flex flex-col h-full">
              <div className="h-2 bg-gradient-to-r from-primary-400 to-secondary-400"></div>
              
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                  <CardTitle className="text-lg group-hover:text-primary-600 transition-colors">
                    {rec.title}
                  </CardTitle>
                  {rec.eco_score && rec.eco_score > 7 && (
                    <div className="flex items-center gap-1 text-sm font-bold text-green-600">
                      <Leaf className="w-4 h-4"/>
                      <span>{rec.eco_score}/10</span>
                    </div>
                  )}
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-xs flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {rec.total_duration}h
                  </Badge>
                  <Badge variant="outline" className="text-xs flex items-center">
                    <DollarSign className="w-3 h-3 mr-1" />
                    {data.budget.currencySymbol}{rec.total_cost}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {rec.best_for}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 flex-1 flex flex-col">
                <p className="text-gray-600 text-sm leading-relaxed flex-1">
                  {rec.description}
                </p>

                {/* Itinerary Preview */}
                {rec.itinerary && rec.itinerary.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-semibold">Itinerary Highlights</h4>
                    {rec.itinerary.slice(0, 2).map((item, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm">
                        <div className="flex items-center gap-1 text-gray-500 min-w-0">
                          <Clock className="w-3 h-3"/>
                          <span className="text-xs">{item.time}</span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-1">
                            <span className="font-medium">{item.activity}</span>
                            {item.is_eco_friendly && <Leaf className="w-3 h-3 text-green-500"/>}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <MapPin className="w-3 h-3"/>
                            <span>{item.location}</span>
                            {item.rating && (
                              <>
                                <Star className="w-3 h-3 text-yellow-500 ml-1"/>
                                <span>{item.rating}</span>
                              </>
                            )}
                          </div>
                          {item.travel_mode && (
                            <div className="text-xs text-gray-400">
                              {item.travel_time} • {item.travel_mode}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {rec.itinerary.length > 2 && (
                      <p className="text-xs text-gray-500">+{rec.itinerary.length - 2} more activities</p>
                    )}
                  </div>
                )}
                
                {/* Pro Tips */}
                {rec.pro_tips && rec.pro_tips.length > 0 && (
                  <div className="bg-primary-50 p-3 rounded-lg">
                    <h5 className="text-xs font-semibold text-primary-800 mb-1">Pro Tips:</h5>
                    <ul className="text-xs text-primary-700 space-y-1">
                      {rec.pro_tips.slice(0, 2).map((tip, i) => (
                        <li key={i}>• {tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="flex gap-2 mt-auto pt-4">
                  <Link to={createPageUrl("CreateTrip")} className="flex-1">
                    <Button 
                      className="w-full bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white"
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      Plan This Trip
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}