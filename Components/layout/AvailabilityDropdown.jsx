import React, { useState, useEffect } from "react";
import { Availability, User } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Save, 
  X,
  Clock,
  Sun,
  Sunset,
  Moon,
  Calendar
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const timeSlots = [
  { value: "morning", label: "Morning", icon: Sun, color: "bg-yellow-100 text-yellow-800" },
  { value: "afternoon", label: "Afternoon", icon: Sun, color: "bg-orange-100 text-orange-800" },
  { value: "evening", label: "Evening", icon: Sunset, color: "bg-purple-100 text-purple-800" },
  { value: "full_day", label: "Full Day", icon: Calendar, color: "bg-blue-100 text-blue-800" }
];

export default function AvailabilityDropdown() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [availabilities, setAvailabilities] = useState([]);
  const [formData, setFormData] = useState({
    date: "",
    time_slots: [],
    notes: ""
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      const userAvailabilities = await Availability.filter({ 
        user_id: user.id, 
        is_active: true 
      }, "-date");
      setAvailabilities(userAvailabilities);
    } catch (error) {
      console.error("Error loading availability data:", error);
    }
  };

  const handleTimeSlotToggle = (slot) => {
    const newSlots = formData.time_slots.includes(slot)
      ? formData.time_slots.filter(s => s !== slot)
      : [...formData.time_slots, slot];
    setFormData({ ...formData, time_slots: newSlots });
  };

  const handleSave = async () => {
    if (!formData.date || formData.time_slots.length === 0) {
      alert("Please select a date and at least one time slot");
      return;
    }

    try {
      await Availability.create({
        user_id: currentUser.id,
        date: formData.date,
        time_slots: formData.time_slots,
        notes: formData.notes
      });

      setFormData({ date: "", time_slots: [], notes: "" });
      setShowAddForm(false);
      loadData();
    } catch (error) {
      console.error("Error saving availability:", error);
      alert("Error saving availability. Please try again.");
    }
  };

  const removeAvailability = async (availabilityId) => {
    try {
      await Availability.update(availabilityId, { is_active: false });
      loadData();
    } catch (error) {
      console.error("Error removing availability:", error);
    }
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          className="w-full justify-start text-left h-auto p-0"
        >
          <Card className="w-full bg-white/60 dark:bg-white/5 border-0 hover:bg-white/80 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <CalendarIcon className="w-4 h-4" />
                My Availability
                <Badge variant="outline" className="text-xs">
                  {availabilities.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0">
              <p className="text-xs text-gray-500">
                {availabilities.length > 0 
                  ? `${availabilities.length} upcoming slots` 
                  : "Set your availability"
                }
              </p>
            </CardContent>
          </Card>
        </Button>
      </PopoverTrigger>
      
      <PopoverContent className="w-80 p-0" side="right" align="start">
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">My Availability</CardTitle>
              <Button
                size="sm"
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="max-h-96 overflow-y-auto">
            <AnimatePresence>
              {showAddForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-4 p-4 bg-gray-50 rounded-lg space-y-4"
                >
                  <div>
                    <label className="text-sm font-medium mb-2 block">Date</label>
                    <Input
                      type="date"
                      min={getTodayDate()}
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Available Time Slots</label>
                    <div className="grid grid-cols-2 gap-2">
                      {timeSlots.map(slot => {
                        const isSelected = formData.time_slots.includes(slot.value);
                        const IconComponent = slot.icon;
                        
                        return (
                          <div
                            key={slot.value}
                            onClick={() => handleTimeSlotToggle(slot.value)}
                            className={`p-3 rounded-lg border cursor-pointer transition-all ${
                              isSelected 
                                ? 'border-teal-500 bg-teal-50' 
                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input 
                                type="checkbox" 
                                checked={isSelected}
                                onChange={() => handleTimeSlotToggle(slot.value)}
                                className="text-teal-600 focus:ring-teal-500"
                              />
                              <IconComponent className={`w-4 h-4 ${isSelected ? 'text-teal-600' : 'text-gray-400'}`} />
                              <span className="text-sm font-medium">{slot.label}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Notes (Optional)</label>
                    <Textarea
                      placeholder="Any specific preferences or notes..."
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      className="text-sm h-20"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={handleSave}
                      disabled={!formData.date || formData.time_slots.length === 0}
                      className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white text-sm"
                    >
                      <Save className="w-4 h-4 mr-1" />
                      Save
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setShowAddForm(false)}
                      className="text-sm"
                    >
                      Cancel
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Upcoming Availability */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Upcoming Availability
              </h4>
              
              {availabilities.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  No availability set yet
                </p>
              ) : (
                <div className="space-y-2">
                  {availabilities.slice(0, 5).map((availability, index) => (
                    <motion.div
                      key={availability.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-3 bg-white rounded-lg border border-gray-100 hover:shadow-sm transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-medium text-gray-900">
                              {formatDate(availability.date)}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {availability.time_slots.map(slot => {
                              const slotInfo = timeSlots.find(s => s.value === slot);
                              const IconComponent = slotInfo?.icon || Clock;
                              
                              return (
                                <Badge
                                  key={slot}
                                  className={`text-xs ${slotInfo?.color || 'bg-gray-100 text-gray-800'}`}
                                >
                                  <IconComponent className="w-3 h-3 mr-1" />
                                  {slotInfo?.label || slot}
                                </Badge>
                              );
                            })}
                          </div>
                          {availability.notes && (
                            <p className="text-xs text-gray-500 mt-1">
                              {availability.notes}
                            </p>
                          )}
                        </div>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => removeAvailability(availability.id)}
                          className="w-6 h-6 text-gray-400 hover:text-red-500"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                  
                  {availabilities.length > 5 && (
                    <p className="text-xs text-gray-500 text-center">
                      +{availabilities.length - 5} more slots
                    </p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
}