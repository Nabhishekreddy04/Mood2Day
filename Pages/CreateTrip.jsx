
import React, { useState, useEffect } from "react";
import { Trip, User } from "@/entities/all";
import { InvokeLLM } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Users, 
  Sparkles,
  Plus,
  Trash2,
  Save,
  Eye,
  EyeOff
} from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function CreateTrip() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [tripData, setTripData] = useState({
    title: "",
    description: "",
    mood_tags: [],
    location: "",
    date: "",
    start_time: "",
    duration_hours: 4,
    budget_min: "",
    budget_max: "",
    max_participants: 4,
    itinerary: [],
    is_public: true,
    participants: []
  });
  
  const [newMoodTag, setNewMoodTag] = useState("");
  const [isGeneratingItinerary, setIsGeneratingItinerary] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadCurrentUser();
  }, []);

  const loadCurrentUser = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
    } catch (error) {
      console.error("Error loading user:", error);
    }
  };

  const handleInputChange = (field, value) => {
    setTripData(prev => ({ ...prev, [field]: value }));
  };

  const addMoodTag = () => {
    if (newMoodTag.trim() && !tripData.mood_tags.includes(newMoodTag.trim())) {
      setTripData(prev => ({
        ...prev,
        mood_tags: [...prev.mood_tags, newMoodTag.trim()]
      }));
      setNewMoodTag("");
    }
  };

  const removeMoodTag = (tagToRemove) => {
    setTripData(prev => ({
      ...prev,
      mood_tags: prev.mood_tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const generateItinerary = async () => {
    if (!tripData.location || !tripData.duration_hours) return;
    
    setIsGeneratingItinerary(true);
    try {
      const prompt = `Create a detailed itinerary for a ${tripData.duration_hours}-hour trip to ${tripData.location}.
      Trip vibe: ${tripData.mood_tags.join(', ') || 'general exploration'}
      Budget range: $${tripData.budget_min || 50} - $${tripData.budget_max || 200}
      Group size: ${tripData.max_participants} people
      Description: ${tripData.description}
      
      Include specific activities, timings, locations, estimated costs, and practical tips.
      Consider transportation between activities and meal breaks.`;

      const result = await InvokeLLM({
        prompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            itinerary: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  time: { type: "string" },
                  activity: { type: "string" },
                  location: { type: "string" },
                  cost: { type: "number" },
                  notes: { type: "string" }
                }
              }
            },
            weather_info: { type: "string" },
            transport_info: { type: "string" },
            total_estimated_cost: { type: "number" }
          }
        }
      });

      setTripData(prev => ({
        ...prev,
        itinerary: result.itinerary || [],
        weather_info: result.weather_info,
        transport_info: result.transport_info
      }));
    } catch (error) {
      console.error("Error generating itinerary:", error);
    }
    setIsGeneratingItinerary(false);
  };

  const addItineraryItem = () => {
    setTripData(prev => ({
      ...prev,
      itinerary: [...prev.itinerary, {
        time: "",
        activity: "",
        location: "",
        cost: 0,
        notes: ""
      }]
    }));
  };

  const updateItineraryItem = (index, field, value) => {
    setTripData(prev => ({
      ...prev,
      itinerary: prev.itinerary.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const removeItineraryItem = (index) => {
    setTripData(prev => ({
      ...prev,
      itinerary: prev.itinerary.filter((_, i) => i !== index)
    }));
  };

  const saveTrip = async () => {
    if (!tripData.title || !tripData.location || !tripData.date) {
      alert("Please fill in the required fields (title, location, date)");
      return;
    }

    setIsSaving(true);
    try {
      await Trip.create({
        ...tripData,
        participants: [currentUser?.id]
      });
      
      // Trigger stats update
      window.dispatchEvent(new CustomEvent('tripUpdated'));
      
      navigate(createPageUrl("MyTrips"));
    } catch (error) {
      console.error("Error saving trip:", error);
      alert("Error saving trip. Please try again.");
    }
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-coral-500 bg-clip-text text-transparent mb-2">
            Create Your Adventure
          </h1>
          <p className="text-gray-600">Plan the perfect trip and invite others to join you</p>
        </motion.div>

        <div className="space-y-8">
          {/* Basic Trip Info */}
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-teal-600" />
                Trip Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Trip Title *</label>
                  <Input
                    value={tripData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Give your trip a catchy name"
                    className="border-gray-200"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Location *</label>
                  <Input
                    value={tripData.location}
                    onChange={(e) => handleInputChange('location', e.target.value)}
                    placeholder="Where are you going?"
                    className="border-gray-200"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Date *</label>
                  <Input
                    type="date"
                    value={tripData.date}
                    onChange={(e) => handleInputChange('date', e.target.value)}
                    className="border-gray-200"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Start Time</label>
                  <Input
                    type="time"
                    value={tripData.start_time}
                    onChange={(e) => handleInputChange('start_time', e.target.value)}
                    className="border-gray-200"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Duration (hours)</label>
                  <Select
                    value={tripData.duration_hours.toString()}
                    onValueChange={(value) => handleInputChange('duration_hours', parseInt(value))}
                  >
                    <SelectTrigger className="border-gray-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">2 hours</SelectItem>
                      <SelectItem value="4">4 hours</SelectItem>
                      <SelectItem value="6">6 hours</SelectItem>
                      <SelectItem value="8">Full day (8 hours)</SelectItem>
                      <SelectItem value="12">Extended (12 hours)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Max Participants</label>
                  <Select
                    value={tripData.max_participants.toString()}
                    onValueChange={(value) => handleInputChange('max_participants', parseInt(value))}
                  >
                    <SelectTrigger className="border-gray-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">Just me + 1</SelectItem>
                      <SelectItem value="4">Small group (4 people)</SelectItem>
                      <SelectItem value="8">Medium group (8 people)</SelectItem>
                      <SelectItem value="15">Large group (15 people)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={tripData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="What makes this trip special? What should people expect?"
                  className="border-gray-200 min-h-20"
                />
              </div>

              {/* Budget */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Min Budget per Person ($)</label>
                  <Input
                    type="number"
                    value={tripData.budget_min}
                    onChange={(e) => handleInputChange('budget_min', e.target.value)}
                    placeholder="0"
                    className="border-gray-200"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Max Budget per Person ($)</label>
                  <Input
                    type="number"
                    value={tripData.budget_max}
                    onChange={(e) => handleInputChange('budget_max', e.target.value)}
                    placeholder="100"
                    className="border-gray-200"
                  />
                </div>
              </div>

              {/* Mood Tags */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Vibe Tags</label>
                <div className="flex gap-2">
                  <Input
                    value={newMoodTag}
                    onChange={(e) => setNewMoodTag(e.target.value)}
                    placeholder="Add a vibe (e.g., 'chill', 'adventurous')"
                    className="flex-1 border-gray-200"
                    onKeyPress={(e) => e.key === 'Enter' && addMoodTag()}
                  />
                  <Button onClick={addMoodTag} variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {tripData.mood_tags.map((tag, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="bg-teal-100 text-teal-800 hover:bg-teal-200 cursor-pointer"
                      onClick={() => removeMoodTag(tag)}
                    >
                      {tag} ×
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Visibility */}
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={() => handleInputChange('is_public', !tripData.is_public)}
                  className="flex items-center gap-2"
                >
                  {tripData.is_public ? (
                    <>
                      <Eye className="w-4 h-4" />
                      Public Trip
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-4 h-4" />
                      Private Trip
                    </>
                  )}
                </Button>
                <span className="text-sm text-gray-500">
                  {tripData.is_public ? 'Others can discover and join' : 'Only you can see this trip'}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Itinerary Section */}
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-coral-500" />
                  Itinerary
                </CardTitle>
                <Button
                  onClick={generateItinerary}
                  disabled={isGeneratingItinerary || !tripData.location}
                  className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white"
                >
                  {isGeneratingItinerary ? (
                    <>
                      <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      AI Generate
                    </>
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {tripData.itinerary.map((item, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <Input
                      placeholder="Time"
                      value={item.time}
                      onChange={(e) => updateItineraryItem(index, 'time', e.target.value)}
                    />
                    <Input
                      placeholder="Activity"
                      value={item.activity}
                      onChange={(e) => updateItineraryItem(index, 'activity', e.target.value)}
                    />
                    <Input
                      placeholder="Location"
                      value={item.location}
                      onChange={(e) => updateItineraryItem(index, 'location', e.target.value)}
                    />
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Cost ($)"
                        value={item.cost}
                        onChange={(e) => updateItineraryItem(index, 'cost', parseFloat(e.target.value) || 0)}
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => removeItineraryItem(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <Textarea
                    placeholder="Notes or tips for this activity"
                    value={item.notes}
                    onChange={(e) => updateItineraryItem(index, 'notes', e.target.value)}
                    className="h-20"
                  />
                </div>
              ))}
              
              <Button
                onClick={addItineraryItem}
                variant="outline"
                className="w-full border-dashed border-2 hover:bg-gray-50"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Activity
              </Button>

              {tripData.weather_info && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">Weather Info</h4>
                  <p className="text-blue-700 text-sm">{tripData.weather_info}</p>
                </div>
              )}

              {tripData.transport_info && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">Transportation</h4>
                  <p className="text-green-700 text-sm">{tripData.transport_info}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-center">
            <Button
              onClick={saveTrip}
              disabled={isSaving}
              size="lg"
              className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white px-12 py-4 text-lg"
            >
              {isSaving ? (
                <>
                  <Save className="w-5 h-5 mr-2 animate-spin" />
                  Saving Trip...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  Create Trip
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
