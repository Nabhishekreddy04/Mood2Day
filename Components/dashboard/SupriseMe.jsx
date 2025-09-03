import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function SurpriseMe({ onComplete }) {
  const handleSurpriseClick = () => {
    // Simple surprise message, no complex generation
    setTimeout(() => {
      onComplete();
    }, 2000);
  };

  return (
    <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 shadow-xl">
      <CardContent className="p-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Sparkles className="w-16 h-16 mx-auto" />
          <div>
            <h3 className="text-3xl font-bold mb-4">Surprise Me!</h3>
            <p className="text-purple-100 text-lg mb-8">
              OK, I will surprise you accordingly! ✨
            </p>
          </div>
          
          <Button
            onClick={handleSurpriseClick}
            size="lg"
            className="bg-white text-purple-600 hover:bg-purple-50 font-semibold px-8 py-4"
          >
            <Zap className="w-5 h-5 mr-2" />
            Perfect!
          </Button>
        </motion.div>
      </CardContent>
    </Card>
  );
}