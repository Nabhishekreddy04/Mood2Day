
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Mic } from "lucide-react";
import { motion } from "framer-motion";

const moodEmojis = [
  { emoji: "😊", label: "Happy", text: "Happy, cheerful, and looking for something fun and uplifting." },
  { emoji: "😌", label: "Relaxed", text: "Feeling calm and want a peaceful, laid-back experience." },
  { emoji: "🥳", label: "Party", text: "Ready to party and socialize with a lively, energetic group." },
  { emoji: "🧗", label: "Adventurous", text: "Feeling adventurous and want to try something exciting and new." },
  { emoji: "🎨", label: "Creative", text: "Feeling creative and want to do something artistic or inspiring." },
  { emoji: "🤔", label: "Curious", text: "Curious and want to learn or explore something educational." },
  { emoji: "🍜", label: "Foodie", text: "Hungry and want to explore delicious food and culinary experiences." },
  { emoji: "🌳", label: "Nature", text: "Want to connect with nature and enjoy outdoor activities." },
  { emoji: "🌱", label: "Eco-Friendly", text: "Want sustainable, environmentally conscious activities and experiences." }
];

const quickMoods = [
  "Need a stress-relieving break from work",
  "Want to celebrate something special",
  "Looking for new experiences to try",
  "Feeling social and want to meet people",
  "Need some me-time and self-care",
  "Want to learn something new today"
];

export default function MoodStep({ data, updateData, onNext }) {
  const [isListening, setIsListening] = useState(false);

  const handleEmojiClick = (moodItem) => {
    updateData({
      mood: moodItem.text,
      moodEmoji: moodItem.emoji,
      isEcoFriendly: moodItem.label === "Eco-Friendly"
    });
  };

  const handleQuickMoodClick = (moodText) => {
    updateData({
      mood: moodText,
      moodEmoji: ''
    });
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
      updateData({ mood: transcript, moodEmoji: '' });
    };

    recognition.onerror = () => {
      setIsListening(false);
      alert("Voice recognition error. Please try again.");
    };

    recognition.start();
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">How are you feeling?</h2>
        <p className="text-gray-600">Your mood helps us find the perfect activities for you</p>
      </div>

      {/* Emoji Selector */}
      <div className="text-center">
        <h3 className="text-lg font-semibold mb-4">Pick your mood</h3>
        <div className="grid grid-cols-4 gap-4">
          {moodEmojis.map((moodItem, index) => (
            <motion.button
              key={moodItem.label}
              onClick={() => handleEmojiClick(moodItem)}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              className={`p-4 rounded-xl transition-all duration-200 ${
                data.mood === moodItem.text 
                  ? 'bg-teal-100 ring-2 ring-teal-500' 
                  : 'hover:bg-gray-100'
              }`}
            >
              <span className="text-4xl drop-shadow-sm">{moodItem.emoji}</span>
              <div className="text-xs text-gray-600 mt-2 font-medium">{moodItem.label}</div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Text Input */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Or describe your mood</h3>
        <div className="relative">
          <Textarea
            placeholder="Tell us more about how you're feeling or what you're looking for..."
            value={data.mood}
            onChange={(e) => updateData({ mood: e.target.value, moodEmoji: '' })}
            className="min-h-24 text-lg resize-none border-gray-200 focus:border-teal-400 focus:ring-teal-400 pr-12"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={handleVoiceInput}
            disabled={isListening}
            className={`absolute top-3 right-3 ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-teal-600'}`}
          >
            <Mic className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Quick Mood Options */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Or choose a common feeling</h3>
        <div className="flex flex-wrap gap-2">
          {quickMoods.map((moodText, index) => (
            <Badge
              key={index}
              variant="outline"
              className={`cursor-pointer transition-all duration-200 px-4 py-2 text-sm ${
                data.mood === moodText
                  ? 'bg-teal-100 text-teal-800 border-teal-300'
                  : 'hover:bg-teal-50 hover:text-teal-700 hover:border-teal-300'
              }`}
              onClick={() => handleQuickMoodClick(moodText)}
            >
              {moodText}
            </Badge>
          ))}
        </div>
      </div>

      {/* Continue Button */}
      <div className="text-center">
        <Button
          onClick={onNext}
          disabled={!data.mood.trim()}
          size="lg"
          className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white px-8"
        >
          Continue to Location
        </Button>
      </div>
    </div>
  );
}
