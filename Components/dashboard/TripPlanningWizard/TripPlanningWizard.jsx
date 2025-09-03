import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

import MoodStep from "./wizard/MoodStep";
import LocationStep from "./wizard/LocationStep";
import BudgetStep from "./wizard/BudgetStep";
import TimingStep from "./wizard/TimingStep";
import StyleStep from "./wizard/StyleStep";
import ResultsStep from "./wizard/ResultsStep";

const steps = [
  { id: 'mood', title: 'Your Mood', component: MoodStep },
  { id: 'location', title: 'Location', component: LocationStep },
  { id: 'budget', title: 'Budget', component: BudgetStep },
  { id: 'timing', title: 'Timing', component: TimingStep },
  { id: 'style', title: 'Style', component: StyleStep },
  { id: 'results', title: 'Results', component: ResultsStep }
];

export default function TripPlanningWizard({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    mood: '',
    moodEmoji: '',
    location: {
      current: null,
      selected: '',
      coordinates: null,
      country: '',
      city: ''
    },
    budget: {
      min: '',
      max: '',
      currency: 'USD',
      currencySymbol: '$'
    },
    timing: {
      date: '',
      startTime: '',
      duration: 4,
      flexibility: 'exact'
    },
    style: {
      type: '',
      groupSize: 'solo',
      interests: []
    },
    recommendations: []
  });

  const updateFormData = (stepData) => {
    setFormData(prev => ({ ...prev, ...stepData }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progress = ((currentStep + 1) / steps.length) * 100;
  const CurrentStepComponent = steps[currentStep].component;

  return (
    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-2xl max-w-4xl mx-auto">
      <CardHeader className="text-center pb-6">
        <CardTitle className="text-2xl bg-gradient-to-r from-teal-600 to-coral-500 bg-clip-text text-transparent">
          Plan Your Perfect Adventure
        </CardTitle>
        <div className="mt-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-500">Step {currentStep + 1} of {steps.length}</span>
            <span className="text-sm font-medium text-teal-600">{steps[currentStep].title}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>

      <CardContent className="px-8 pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="min-h-96"
          >
            <CurrentStepComponent
              data={formData}
              updateData={updateFormData}
              onNext={nextStep}
              onComplete={onComplete}
            />
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <Button
            onClick={prevStep}
            disabled={currentStep === 0}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          {currentStep < steps.length - 1 && (
            <Button
              onClick={nextStep}
              className="flex items-center gap-2 bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}