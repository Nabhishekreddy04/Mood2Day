import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Wallet } from "lucide-react";
import { motion } from "framer-motion";

const budgetPresets = [
  { label: "Free Activities", min: 0, max: 0, description: "Parks, free museums, walks" },
  { label: "Budget Friendly", min: 0, max: 25, description: "Street food, local spots" },
  { label: "Moderate", min: 25, max: 75, description: "Nice restaurants, activities" },
  { label: "Comfortable", min: 75, max: 150, description: "Premium experiences" },
  { label: "Luxury", min: 150, max: 500, description: "High-end dining, exclusive" },
  { label: "No Limit", min: 0, max: 999999, description: "Sky's the limit!" }
];

export default function BudgetStep({ data, updateData, onNext }) {
  const handlePresetClick = (preset) => {
    updateData({
      budget: {
        ...data.budget,
        min: preset.min.toString(),
        max: preset.max === 999999 ? '' : preset.max.toString()
      }
    });
  };

  const handleCustomBudget = (field, value) => {
    updateData({
      budget: {
        ...data.budget,
        [field]: value
      }
    });
  };

  const isValidBudget = () => {
    const min = parseFloat(data.budget.min) || 0;
    const max = parseFloat(data.budget.max) || Infinity;
    return min >= 0 && (data.budget.max === '' || max >= min);
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">What's your budget?</h2>
        <p className="text-gray-600">
          Budget per person in {data.budget.currencySymbol} {data.budget.currency}
        </p>
      </div>

      {/* Budget Presets */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Quick Budget Options</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgetPresets.map((preset, index) => {
            const isSelected = 
              data.budget.min === preset.min.toString() && 
              (preset.max === 999999 ? data.budget.max === '' : data.budget.max === preset.max.toString());
            
            return (
              <motion.div
                key={preset.label}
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
                  onClick={() => handlePresetClick(preset)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-gray-900">{preset.label}</h4>
                          {preset.max === 999999 ? (
                            <Badge variant="outline" className="text-xs">No Limit</Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              {preset.min === preset.max ? 
                                `${data.budget.currencySymbol}${preset.min}` : 
                                `${data.budget.currencySymbol}${preset.min}-${preset.max}`
                              }
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">{preset.description}</p>
                      </div>
                      <Wallet className={`w-5 h-5 ${isSelected ? 'text-teal-600' : 'text-gray-400'}`} />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Custom Budget */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Or set a custom budget</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Minimum Budget ({data.budget.currencySymbol})
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="number"
                min="0"
                placeholder="0"
                value={data.budget.min}
                onChange={(e) => handleCustomBudget('min', e.target.value)}
                className="pl-10 text-lg border-gray-300 focus:border-teal-400 focus:ring-teal-400"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Budget ({data.budget.currencySymbol})
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="number"
                min={data.budget.min || "0"}
                placeholder="No limit"
                value={data.budget.max}
                onChange={(e) => handleCustomBudget('max', e.target.value)}
                className="pl-10 text-lg border-gray-300 focus:border-teal-400 focus:ring-teal-400"
              />
            </div>
          </div>
        </div>
        
        {!isValidBudget() && (
          <p className="text-red-500 text-sm mt-2">
            Maximum budget should be greater than or equal to minimum budget
          </p>
        )}
      </div>

      {/* Budget Summary */}
      {isValidBudget() && (data.budget.min || data.budget.max) && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-teal-50 to-coral-50 p-4 rounded-lg border border-teal-200"
        >
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-teal-600" />
            <span className="text-sm font-medium">
              Budget Range: {data.budget.currencySymbol}{data.budget.min || '0'} - {data.budget.max ? `${data.budget.currencySymbol}${data.budget.max}` : 'No limit'}
            </span>
          </div>
        </motion.div>
      )}

      {/* Continue Button */}
      <div className="text-center">
        <Button
          onClick={onNext}
          disabled={!isValidBudget() || (!data.budget.min && !data.budget.max)}
          size="lg"
          className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white px-8"
        >
          Continue to Timing
        </Button>
      </div>
    </div>
  );
}