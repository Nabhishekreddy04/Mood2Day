
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Mic, Send } from "lucide-react";
import { motion } from "framer-motion";

const moodEmojis = [
  { emoji: "😊", label: "Happy", text: "Happy, cheerful, and looking for something fun." },
  { emoji: "😌", label: "Relaxed", text: "Feeling relaxed and looking for a calm, peaceful activity." },
  { emoji: "🥳", label: "Party", text: "Ready to party and socialize with a lively group." },
  { emoji: "🧗", label: "Adventurous", text: "Feeling adventurous and want to try something exciting and new." },
  { emoji: "🎨", label: "Creative", text: "Feeling creative and want to do something artistic or inspiring." },
  { emoji: "🤔", label: "Curious", text: "Curious and want to learn or explore something new." },
  { emoji: "🍜", label: "Foodie", text: "Hungry and want to explore some delicious food." },
  { emoji: "🌳", label: "Nature", text: "Want to connect with nature and get outdoors." },
];

export default function MoodInput({ 
  mood, 
  setMood, 
  onGenerate, 
  isGenerating, 
  suggestions,
  filters,
  setFilters 
}) {
  const [isListening, setIsListening] = useState(false);

  const handleSuggestionClick = (suggestion) => {
    setMood(suggestion);
  };

  const handleEmojiClick = (moodText) => {
    setMood(moodText);
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Voice input not supported in this browser");
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setMood(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
      alert("Voice recognition error. Please try again.");
    };

    recognition.start();
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
      <CardContent className="p-8">
        <div className="space-y-6">
          {/* Main Input */}
          <div className="relative">
            <Textarea
              placeholder="Describe your mood, what you're feeling, or what kind of experience you're craving..."
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="min-h-24 text-lg resize-none border-gray-200 focus:border-teal-400 focus:ring-teal-400"
            />
            <div className="absolute top-3 right-3 flex gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleVoiceInput}
                disabled={isListening}
                className={`${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-teal-600'}`}
              >
                <Mic className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Emoji Mood Selector */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3 text-center">...or pick a mood</p>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
              {moodEmojis.map((moodItem, index) => (
                <motion.button
                  key={moodItem.label}
                  onClick={() => handleEmojiClick(moodItem.text)}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex flex-col items-center p-3 rounded-xl hover:bg-teal-50/80 transition-colors duration-200"
                >
                  <span className="text-4xl drop-shadow-sm">{moodItem.emoji}</span>
                  <span className="text-xs text-gray-500 mt-1 font-medium">{moodItem.label}</span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Quick Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Budget</label>
              <Select value={filters.budget} onValueChange={(value) => setFilters({...filters, budget: value})}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Budget</SelectItem>
                  <SelectItem value="free">Free Activities</SelectItem>
                  <SelectItem value="budget">Budget Friendly ($0-25)</SelectItem>
                  <SelectItem value="moderate">Moderate ($25-100)</SelectItem>
                  <SelectItem value="premium">Premium ($100+)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Duration</label>
              <Select value={filters.duration} onValueChange={(value) => setFilters({...filters, duration: value})}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Duration</SelectItem>
                  <SelectItem value="quick">Quick (1-2 hours)</SelectItem>
                  <SelectItem value="half">Half Day (3-5 hours)</SelectItem>
                  <SelectItem value="full">Full Day (6+ hours)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Style</label>
              <Select value={filters.style} onValueChange={(value) => setFilters({...filters, style: value})}>
                <SelectTrigger className="border-gray-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any Style</SelectItem>
                  <SelectItem value="solo">Solo Adventure</SelectItem>
                  <SelectItem value="group">Group Activity</SelectItem>
                  <SelectItem value="romantic">Romantic</SelectItem>
                  <SelectItem value="family">Family Friendly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Mood Suggestions */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">...or choose a vibe</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300 transition-all duration-200 px-3 py-1"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </Badge>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <Button
            onClick={onGenerate}
            disabled={!mood.trim() || isGenerating}
            className="w-full bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white font-semibold py-4 text-lg"
            size="lg"
          >
            {isGenerating ? (
              <>
                <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                Creating your perfect adventure...
              </>
            ) : (
              <>
                <Send className="w-5 h-5 mr-2" />
                Generate My Adventure
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
