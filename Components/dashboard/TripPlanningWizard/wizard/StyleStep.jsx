import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Users, 
  Heart, 
  Baby,
  Mountain,
  Utensils,
  Palette,
  Book,
  Music,
  Camera,
  ShoppingBag,
  Gamepad2
} from "lucide-react";
import { motion } from "framer-motion";

const groupSizeOptions = [
  { value: "solo", label: "Solo Adventure", icon: User, description: "Just me, myself, and I" },
  { value: "couple", label: "Couple", icon: Heart, description: "Romantic time for two" },
  { value: "small_group", label: "Small Group (3-5)", icon: Users, description: "Close friends" },
  { value: "large_group", label: "Large Group (6+)", icon: Users, description: "The more the merrier" },
  { value: "family", label: "Family", icon: Baby, description: "Family-friendly activities" }
];

const activityTypes = [
  { value: "adventure", label: "Adventure", icon: Mountain, description: "Thrilling experiences" },
  { value: "food", label: "Food & Dining", icon: Utensils, description: "Culinary experiences" },
  { value: "arts", label: "Arts & Culture", icon: Palette, description: "Museums, galleries, shows" },
  { value: "learning", label: "Learning", icon: Book, description: "Educational activities" },
  { value: "entertainment", label: "Entertainment", icon: Music, description: "Shows, concerts, events" },
  { value: "photography", label: "Photography", icon: Camera, description: "Picture-perfect spots" },
  { value: "shopping", label: "Shopping", icon: ShoppingBag, description: "Retail therapy" },
  { value: "gaming", label: "Gaming & Fun", icon: Gamepad2, description: "Arcades, gaming cafes" }
];

const interests = [
  "History", "Art", "Music", "Food", "Nature", "Photography", 
  "Sports", "Technology", "Fashion", "Architecture", "Literature", "Movies"
];

export default function StyleStep({ data, updateData, onNext }) {
  const handleStyleUpdate = (field, value) => {
    updateData({
      style: {
        ...data.style,
        [field]: value
      }
    });
  };

  const toggleInterest = (interest) => {
    const currentInterests = data.style.interests || [];
    const isSelected = currentInterests.includes(interest);
    
    const newInterests = isSelected
      ? currentInterests.filter(i => i !== interest)
      : [...currentInterests, interest];
    
    handleStyleUpdate('interests', newInterests);
  };

  const isValidStyle = () => {
    return data.style.groupSize && data.style.type;
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">What's your style?</h2>
        <p className="text-gray-600">Help us match you with the perfect activities</p>
      </div>

      {/* Group Size */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Who's coming along?</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groupSizeOptions.map((option, index) => {
            const isSelected = data.style.groupSize === option.value;
            const IconComponent = option.icon;
            
            return (
              <motion.div
                key={option.value}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                    isSelected 
                      ? 'ring-2 ring-teal-500 bg-teal-50' 
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleStyleUpdate('groupSize', option.value)}
                >
                  <CardContent className="p-4">
                    <div className="text-center">
                      <IconComponent className={`w-8 h-8 mx-auto mb-2 ${isSelected ? 'text-teal-600' : 'text-gray-400'}`} />
                      <h4 className="font-semibold text-gray-900 mb-1">{option.label}</h4>
                      <p className="text-xs text-gray-500">{option.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Activity Type */}
      <div>
        <h3 className="text-lg font-semibold mb-4">What type of activities do you prefer?</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {activityTypes.map((type, index) => {
            const isSelected = data.style.type === type.value;
            const IconComponent = type.icon;
            
            return (
              <motion.div
                key={type.value}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                    isSelected 
                      ? 'ring-2 ring-coral-500 bg-coral-50' 
                      : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleStyleUpdate('type', type.value)}
                >
                  <CardContent className="p-3">
                    <div className="text-center">
                      <IconComponent className={`w-6 h-6 mx-auto mb-2 ${isSelected ? 'text-coral-500' : 'text-gray-400'}`} />
                      <h4 className="font-medium text-gray-900 text-sm mb-1">{type.label}</h4>
                      <p className="text-xs text-gray-500 leading-tight">{type.description}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Interests */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Your interests (optional)</h3>
        <div className="flex flex-wrap gap-2">
          {interests.map((interest, index) => {
            const isSelected = data.style.interests?.includes(interest);
            
            return (
              <motion.div
                key={interest}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.02 }}
              >
                <Badge
                  variant="outline"
                  className={`cursor-pointer transition-all duration-200 px-3 py-2 text-sm ${
                    isSelected
                      ? 'bg-purple-100 text-purple-800 border-purple-300'
                      : 'hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300'
                  }`}
                  onClick={() => toggleInterest(interest)}
                >
                  {interest}
                </Badge>
              </motion.div>
            );
          })}
        </div>
        
        {data.style.interests?.length > 0 && (
          <p className="text-sm text-gray-500 mt-2">
            Selected: {data.style.interests.join(', ')}
          </p>
        )}
      </div>

      {/* Style Summary */}
      {isValidStyle() && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-teal-50 to-coral-50 p-4 rounded-lg border border-teal-200"
        >
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-teal-600" />
            <span className="text-sm font-medium">
              {groupSizeOptions.find(g => g.value === data.style.groupSize)?.label} • 
              {activityTypes.find(t => t.value === data.style.type)?.label}
            </span>
          </div>
          {data.style.interests?.length > 0 && (
            <div className="text-xs text-gray-600">
              Interests: {data.style.interests.slice(0, 3).join(', ')}
              {data.style.interests.length > 3 && ` +${data.style.interests.length - 3} more`}
            </div>
          )}
        </motion.div>
      )}

      {/* Continue Button */}
      <div className="text-center">
        <Button
          onClick={onNext}
          disabled={!isValidStyle()}
          size="lg"
          className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white px-8"
        >
          Get My Recommendations
        </Button>
      </div>
    </div>
  );
}