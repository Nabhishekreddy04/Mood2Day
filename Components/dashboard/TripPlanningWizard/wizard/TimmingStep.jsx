import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Clock, Calendar } from "lucide-react";
import { motion } from "framer-motion";

const durationOptions = [
  { value: 1, label: "1 hour", description: "Quick coffee or snack" },
  { value: 2, label: "2 hours", description: "Short activity" },
  { value: 4, label: "Half day (4 hours)", description: "Perfect for exploration" },
  { value: 6, label: "6 hours", description: "Extended adventure" },
  { value: 8, label: "Full day (8 hours)", description: "Complete experience" },
  { value: 12, label: "Extended day (12 hours)", description: "Epic adventure" }
];

const flexibilityOptions = [
  { value: "exact", label: "Exact timing", description: "Stick to the schedule" },
  { value: "flexible", label: "Flexible (+/- 1 hour)", description: "Some wiggle room" },
  { value: "very_flexible", label: "Very flexible", description: "Go with the flow" }
];

export default function TimingStep({ data, updateData, onNext }) {
  const handleTimingUpdate = (field, value) => {
    updateData({
      timing: {
        ...data.timing,
        [field]: value
      }
    });
  };

  const handleDurationClick = (duration) => {
    handleTimingUpdate('duration', duration);
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const isValidTiming = () => {
    return data.timing.date && data.timing.duration;
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">When do you want to go?</h2>
        <p className="text-gray-600">Set your preferred date, time, and duration</p>
      </div>

      {/* Date & Time Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            <Calendar className="inline w-4 h-4 mr-2" />
            Date
          </label>
          <Input
            type="date"
            min={getTodayDate()}
            value={data.timing.date}
            onChange={(e) => handleTimingUpdate('date', e.target.value)}
            className="text-lg border-gray-300 focus:border-teal-400 focus:ring-teal-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            <Clock className="inline w-4 h-4 mr-2" />
            Start Time (Optional)
          </label>
          <Input
            type="time"
            value={data.timing.startTime}
            onChange={(e) => handleTimingUpdate('startTime', e.target.value)}
            className="text-lg border-gray-300 focus:border-teal-400 focus:ring-teal-400"
          />
        </div>
      </div>

      {/* Duration Options */}
      <div>
        <h3 className="text-lg font-semibold mb-4">How long do you want to spend?</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {durationOptions.map((option, index) => {
            const isSelected = data.timing.duration === option.value;
            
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
                  onClick={() => handleDurationClick(option.value)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gray-900">{option.label}</h4>
                          <Badge variant="outline" className="text-xs">
                            {option.value}h
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500">{option.description}</p>
                      </div>
                      <Clock className={`w-5 h-5 ${isSelected ? 'text-teal-600' : 'text-gray-400'}`} />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Time Flexibility */}
      <div>
        <h3 className="text-lg font-semibold mb-4">How flexible are your timings?</h3>
        <div className="space-y-3">
          {flexibilityOptions.map((option) => (
            <Card
              key={option.value}
              className={`cursor-pointer transition-all duration-200 hover:shadow-sm ${
                data.timing.flexibility === option.value 
                  ? 'ring-2 ring-coral-500 bg-coral-50' 
                  : 'hover:bg-gray-50'
              }`}
              onClick={() => handleTimingUpdate('flexibility', option.value)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">{option.label}</h4>
                    <p className="text-sm text-gray-500">{option.description}</p>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    data.timing.flexibility === option.value 
                      ? 'bg-coral-500 border-coral-500' 
                      : 'border-gray-300'
                  }`}>
                    {data.timing.flexibility === option.value && (
                      <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Timing Summary */}
      {isValidTiming() && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-teal-50 to-coral-50 p-4 rounded-lg border border-teal-200"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-teal-600" />
            <span className="text-sm font-medium">
              {data.timing.date} {data.timing.startTime && `at ${data.timing.startTime}`} 
              • Duration: {data.timing.duration} hours
              {data.timing.flexibility !== 'exact' && ` (${flexibilityOptions.find(f => f.value === data.timing.flexibility)?.label})`}
            </span>
          </div>
        </motion.div>
      )}

      {/* Continue Button */}
      <div className="text-center">
        <Button
          onClick={onNext}
          disabled={!isValidTiming()}
          size="lg"
          className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white px-8"
        >
          Continue to Style
        </Button>
      </div>
    </div>
  );
}