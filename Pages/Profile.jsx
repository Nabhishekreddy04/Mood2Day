import React, { useState, useEffect } from "react";
import { User } from "@/entities/User";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  User as UserIcon, 
  MapPin, 
  Heart, 
  Camera, 
  Calendar as CalendarIcon,
  Plus,
  Save,
  Moon,
  Sun
} from "lucide-react";
import { motion } from "framer-motion";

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

export default function Profile() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [availableDates, setAvailableDates] = useState([]);
  const [formData, setFormData] = useState({
    username: '',
    bio: '',
    location: '',
    interests: [],
    travel_style: '',
    avatar_url: ''
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      setFormData({
        username: user.username || '',
        bio: user.bio || '',
        location: user.location || '',
        interests: user.interests || [],
        travel_style: user.travel_style || '',
        avatar_url: user.avatar_url || ''
      });
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  const handleSave = async () => {
    try {
      await User.updateMyUserData(formData);
      setCurrentUser({ ...currentUser, ...formData });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  const toggleInterest = (interest) => {
    const newInterests = formData.interests.includes(interest)
      ? formData.interests.filter(i => i !== interest)
      : [...formData.interests, interest];
    setFormData({ ...formData, interests: newInterests });
  };

  const handleDateSelect = (date) => {
    const dateString = date.toISOString().split('T')[0];
    setAvailableDates(prev => 
      prev.includes(dateString) 
        ? prev.filter(d => d !== dateString)
        : [...prev, dateString]
    );
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    // Apply theme to document
    document.documentElement.classList.toggle('dark', !isDarkMode);
  };

  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? 'dark bg-gray-900' : 'bg-gradient-to-br from-teal-50 to-coral-50'}`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-coral-500 bg-clip-text text-transparent">
            My Profile
          </h1>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={toggleTheme}
              className="flex items-center gap-2"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {isDarkMode ? 'Light' : 'Dark'} Mode
            </Button>
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button onClick={handleSave}><Save className="w-4 h-4 mr-2" />Save</Button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl dark:bg-gray-800/80">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <UserIcon className="w-5 h-5 text-teal-600" />
                  Profile Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Avatar & Basic Info */}
                <div className="flex items-start gap-6">
                  <div className="relative">
                    <Avatar className="w-24 h-24">
                      <AvatarImage src={formData.avatar_url} />
                      <AvatarFallback className="text-2xl bg-gradient-to-r from-teal-400 to-coral-400 text-white">
                        {formData.username?.charAt(0)?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <Button size="icon" variant="outline" className="absolute -bottom-2 -right-2">
                        <Camera className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  <div className="flex-1 space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Username</label>
                      {isEditing ? (
                        <Input
                          value={formData.username}
                          onChange={(e) => setFormData({...formData, username: e.target.value})}
                          placeholder="Create a unique username"
                        />
                      ) : (
                        <p className="text-lg font-medium">{formData.username || 'Add username'}</p>
                      )}
                    </div>

                    <div>
                      <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Location
                      </label>
                      {isEditing ? (
                        <Input
                          value={formData.location}
                          onChange={(e) => setFormData({...formData, location: e.target.value})}
                          placeholder="Your current city/location"
                        />
                      ) : (
                        <p className="text-gray-600">{formData.location || 'Add your location'}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Bio</label>
                  {isEditing ? (
                    <Textarea
                      value={formData.bio}
                      onChange={(e) => setFormData({...formData, bio: e.target.value})}
                      placeholder="Tell others about yourself, your travel style, and what you love to do..."
                      className="min-h-24"
                    />
                  ) : (
                    <p className="text-gray-600 leading-relaxed">
                      {formData.bio || 'Add a bio to tell others about yourself'}
                    </p>
                  )}
                </div>

                {/* Travel Style */}
                <div>
                  <label className="text-sm font-medium mb-3 block">Travel Style</label>
                  {isEditing ? (
                    <Select
                      value={formData.travel_style}
                      onValueChange={(value) => setFormData({...formData, travel_style: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select your travel style" />
                      </SelectTrigger>
                      <SelectContent>
                        {travelStyles.map(style => (
                          <SelectItem key={style.value} value={style.value}>
                            {style.emoji} {style.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div>
                      {formData.travel_style ? (
                        <Badge className="bg-teal-100 text-teal-800 text-sm px-3 py-1">
                          {travelStyles.find(s => s.value === formData.travel_style)?.emoji}{' '}
                          {travelStyles.find(s => s.value === formData.travel_style)?.label}
                        </Badge>
                      ) : (
                        <p className="text-gray-500">Select your travel style</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Interests */}
                <div>
                  <label className="text-sm font-medium mb-3 block">Interests</label>
                  <div className="flex flex-wrap gap-2">
                    {interests.map(interest => (
                      <Badge
                        key={interest}
                        variant={formData.interests.includes(interest) ? "default" : "outline"}
                        className={`cursor-pointer transition-all ${
                          isEditing ? 'hover:scale-105' : ''
                        } ${
                          formData.interests.includes(interest) 
                            ? 'bg-coral-100 text-coral-800 border-coral-300' 
                            : 'hover:bg-gray-100'
                        }`}
                        onClick={() => isEditing && toggleInterest(interest)}
                      >
                        {interest}
                      </Badge>
                    ))}
                  </div>
                  {formData.interests.length === 0 && (
                    <p className="text-gray-500 text-sm mt-2">
                      {isEditing ? 'Click interests to select them' : 'No interests selected'}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Availability Calendar */}
          <div className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl dark:bg-gray-800/80">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-coral-500" />
                  My Availability
                </CardTitle>
                <p className="text-sm text-gray-600">Mark dates when you're free for adventures</p>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="multiple"
                  selected={availableDates.map(d => new Date(d))}
                  onSelect={handleDateSelect}
                  className="rounded-md border"
                />
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Available dates:</p>
                  <div className="flex flex-wrap gap-1">
                    {availableDates.slice(0, 5).map(date => (
                      <Badge key={date} variant="outline" className="text-xs">
                        {new Date(date).toLocaleDateString()}
                      </Badge>
                    ))}
                    {availableDates.length > 5 && (
                      <Badge variant="outline" className="text-xs">
                        +{availableDates.length - 5} more
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="bg-gradient-to-r from-teal-500 to-coral-500 text-white border-0">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    <span className="font-semibold">Adventure Stats</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Trips Planned</span>
                      <span className="font-medium">0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Friends</span>
                      <span className="font-medium">0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Places Visited</span>
                      <span className="font-medium">0</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}