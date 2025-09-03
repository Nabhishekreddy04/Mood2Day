import React, { useState, useRef } from "react";
import { User } from "@/entities/User";
import { UploadFile } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  User as UserIcon, 
  MapPin, 
  Camera,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const interests = [
  "Adventure", "Food", "Art", "Music", "Nature", "Photography", 
  "Sports", "Technology", "Fashion", "Architecture", "Literature", 
  "Movies", "History", "Culture", "Shopping", "Nightlife"
];

const travelStyles = [
  { value: "adventurous", label: "Adventurous", emoji: "🧗" },
  { value: "relaxed", label: "Relaxed", emoji: "😌" },
  { value: "cultural", label: "Cultural", emoji: "🏛️" },
  { value: "foodie", label: "Foodie", emoji: "🍜" },
  { value: "nightlife", label: "Nightlife", emoji: "🌃" },
  { value: "budget", label: "Budget Traveler", emoji: "💰" },
  { value: "luxury", label: "Luxury", emoji: "✨" }
];

export default function UserSetup() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    bio: '',
    location: '',
    interests: [],
    travel_style: '',
    avatar_url: ''
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleInterest = (interest) => {
    const newInterests = formData.interests.includes(interest)
      ? formData.interests.filter(i => i !== interest)
      : [...formData.interests, interest];
    setFormData(prev => ({ ...prev, interests: newInterests }));
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const result = await UploadFile({ file });
      setFormData(prev => ({ ...prev, avatar_url: result.file_url }));
    } catch (error) {
      console.error("Error uploading photo:", error);
      alert("Failed to upload photo. Please try again.");
    }
    setIsUploading(false);
  };

  const handleSave = async () => {
    if (!formData.username.trim()) {
      alert("Please enter a username");
      return;
    }

    setIsSaving(true);
    try {
      await User.updateMyUserData(formData);
      navigate(createPageUrl("Dashboard"));
    } catch (error) {
      console.error("Error saving user data:", error);
      alert("Failed to save profile. Please try again.");
    }
    setIsSaving(false);
  };

  return (
    <div className="min-h-screen p-6 gradient-bg">
      <div className="max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="w-20 h-20 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center shadow-xl mx-auto mb-6">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent mb-4">
            Welcome to MoodTrip!
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Let's set up your profile to find perfect adventures and connect with fellow travelers
          </p>
        </motion.div>

        <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Create Your Profile</CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            {/* Profile Photo */}
            <div className="text-center">
              <div className="relative inline-block">
                <Avatar className="w-32 h-32 mx-auto">
                  <AvatarImage src={formData.avatar_url} />
                  <AvatarFallback className="text-3xl bg-gradient-to-r from-primary-400 to-secondary-400 text-white">
                    {formData.username?.charAt(0)?.toUpperCase() || <UserIcon className="w-16 h-16" />}
                  </AvatarFallback>
                </Avatar>
                <Button
                  variant="outline"
                  size="icon"
                  className="absolute -bottom-2 -right-2 rounded-full shadow-lg"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  <Camera className="w-4 h-4" />
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </div>
              {isUploading && (
                <p className="text-sm text-gray-500 mt-2">Uploading photo...</p>
              )}
            </div>

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Username *</label>
                <Input
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  placeholder="Create a unique username"
                  className="text-lg"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </label>
                <Input
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="Your current city/country"
                  className="text-lg"
                />
              </div>
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Bio</label>
              <Textarea
                value={formData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                placeholder="Tell others about yourself, your travel style, and what you love to do..."
                className="min-h-24"
              />
            </div>

            {/* Travel Style */}
            <div className="space-y-3">
              <label className="text-sm font-medium">Travel Style</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {travelStyles.map(style => (
                  <Card
                    key={style.value}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                      formData.travel_style === style.value 
                        ? 'ring-2 ring-primary-500 bg-primary-50' 
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => handleInputChange('travel_style', style.value)}
                  >
                    <CardContent className="p-3 text-center">
                      <div className="text-2xl mb-1">{style.emoji}</div>
                      <div className="text-xs font-medium">{style.label}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Interests */}
            <div className="space-y-3">
              <label className="text-sm font-medium">Interests (Select all that apply)</label>
              <div className="flex flex-wrap gap-2">
                {interests.map(interest => (
                  <Badge
                    key={interest}
                    variant={formData.interests.includes(interest) ? "default" : "outline"}
                    className={`cursor-pointer transition-all hover:scale-105 ${
                      formData.interests.includes(interest) 
                        ? 'bg-primary-100 text-primary-800 border-primary-300' 
                        : 'hover:bg-gray-100'
                    }`}
                    onClick={() => toggleInterest(interest)}
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Complete Button */}
            <div className="text-center pt-6">
              <Button
                onClick={handleSave}
                disabled={!formData.username.trim() || isSaving}
                size="lg"
                className="bg-gradient-to-r from-primary-500 to-secondary-500 hover:from-primary-600 hover:to-secondary-600 text-white px-12 py-4 text-lg"
              >
                {isSaving ? (
                  <>
                    <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                    Setting up your profile...
                  </>
                ) : (
                  <>
                    Complete Setup
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}