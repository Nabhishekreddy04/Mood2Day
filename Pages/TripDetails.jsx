import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Trip, User } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  MapPin, 
  Calendar, 
  Clock, 
  Users, 
  DollarSign,
  Share2,
  Copy,
  UserPlus,
  Edit,
  Trash2,
  ArrowLeft
} from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import InviteFriendsModal from "../components/trips/InviteFriendsModal";

export default function TripDetails() {
  const location = useLocation();
  const [trip, setTrip] = useState(null);
  const [creator, setCreator] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  useEffect(() => {
    const tripId = new URLSearchParams(location.search).get("id");
    if (tripId) {
      loadTripDetails(tripId);
    }
  }, [location.search]);

  const loadTripDetails = async (tripId) => {
    setIsLoading(true);
    try {
      const user = await User.me();
      setCurrentUser(user);

      const tripData = await Trip.get(tripId);
      setTrip(tripData);

      // Fetch creator
      const tripCreator = await User.filter({ email: tripData.created_by });
      if (tripCreator.length > 0) {
        setCreator(tripCreator[0]);
      }

      // Fetch participants
      if (tripData.participants && tripData.participants.length > 0) {
        const participantUsers = await User.filter({ id: { $in: tripData.participants } });
        setParticipants(participantUsers);
      }
    } catch (error) {
      console.error("Error loading trip details:", error);
    }
    setIsLoading(false);
  };
  
  const copyShareLink = () => {
    const shareUrl = `${window.location.origin}${createPageUrl(`TripDetails?id=${trip.id}`)}`;
    navigator.clipboard.writeText(shareUrl);
    alert('Trip link copied to clipboard!');
  };

  const shareToWhatsApp = () => {
    const shareUrl = `${window.location.origin}${createPageUrl(`TripDetails?id=${trip.id}`)}`;
    const message = `Check out this trip: ${trip.title}! ${shareUrl}`;
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  if (isLoading) {
    return <div className="p-6 text-center">Loading trip details...</div>;
  }

  if (!trip) {
    return <div className="p-6 text-center">Trip not found.</div>;
  }

  const isCreator = currentUser?.email === trip.created_by;
  const isParticipant = trip.participants?.includes(currentUser?.id);

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        <InviteFriendsModal 
          isOpen={isInviteModalOpen}
          onClose={() => setIsInviteModalOpen(false)}
          tripId={trip.id}
        />

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to={createPageUrl("MyTrips")} className="flex items-center gap-2 text-gray-500 hover:text-gray-800 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to My Trips
          </Link>
        </motion.div>

        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-xl">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-teal-600 to-coral-500 bg-clip-text text-transparent mb-2">
                  {trip.title}
                </CardTitle>
                <div className="flex flex-wrap gap-2">
                  {trip.mood_tags?.map(tag => (
                    <Badge key={tag} variant="outline">{tag}</Badge>
                  ))}
                </div>
              </div>
              {isCreator && (
                <div className="flex gap-2">
                  <Button variant="outline" size="icon"><Edit className="w-4 h-4" /></Button>
                  <Button variant="outline" size="icon" className="text-red-500 hover:text-red-600"><Trash2 className="w-4 h-4" /></Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-gray-600 text-lg">{trip.description}</p>
            
            <Separator />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <InfoItem icon={MapPin} label="Location" value={trip.location} />
                <InfoItem icon={Calendar} label="Date" value={format(new Date(trip.date), "EEEE, MMMM d, yyyy")} />
                <InfoItem icon={Clock} label="Time" value={`${trip.start_time} (${trip.duration_hours} hours)`} />
                <InfoItem icon={DollarSign} label="Budget" value={`$${trip.budget_min} - $${trip.budget_max} per person`} />
              </div>

              {/* Share Section */}
              <Card className="bg-gray-50 p-4">
                <CardTitle className="text-lg mb-4 flex items-center gap-2">
                  <Share2 className="w-5 h-5" />
                  Share this Adventure
                </CardTitle>
                <div className="space-y-3">
                  <Button className="w-full" onClick={() => setIsInviteModalOpen(true)}>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Invite Friends
                  </Button>
                  <Button className="w-full bg-green-500 hover:bg-green-600" onClick={shareToWhatsApp}>
                    <svg className="w-4 h-4 mr-2" role="img" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2.01c-5.52 0-9.99 4.47-9.99 9.99 0 1.77.46 3.45 1.28 4.91L2.01 22l5.25-1.38c1.41.79 3.03 1.21 4.78 1.21h.01c5.52 0 9.99-4.47 9.99-9.99s-4.47-9.99-9.99-9.99zM12.04 20.09h-.01c-1.55 0-3.04-.42-4.32-1.18l-.31-.18-3.21.84.86-3.14-.2-.33c-.83-1.33-1.28-2.91-1.28-4.58 0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8 8zM17.47 14.4c-.28-.14-1.64-.81-1.89-.9-.25-.09-.43-.14-.62.14-.18.28-.71.9-.88 1.08-.16.18-.32.2-.59.07-.28-.14-1.18-.43-2.24-1.38-.83-.72-1.39-1.62-1.55-1.89-.16-.28-.02-.43.12-.57.13-.13.28-.32.42-.48.14-.16.18-.28.28-.46.09-.18.05-.37-.02-.51s-.62-1.48-.84-2.02c-.23-.54-.46-.47-.62-.47-.16 0-.34-.02-.52-.02-.18 0-.46.07-.7.35-.25.28-.95.93-1.18 2.25-.23 1.32.73 2.6 1.41 3.58.68.98 2.37 3.01 5.76 4.23.83.3 1.48.49 1.99.62.75.19 1.41.13 1.93-.09.59-.25 1.64-1.08 1.89-2.07.25-1-.02-1.59-.28-1.73z"/></svg>
                    Share on WhatsApp
                  </Button>
                  <Button className="w-full" variant="outline" onClick={copyShareLink}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Link
                  </Button>
                </div>
              </Card>
            </div>

            <Separator />
            
            {/* Participants */}
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2"><Users className="w-5 h-5"/>Participants ({participants.length}/{trip.max_participants})</h3>
              <div className="flex flex-wrap gap-4">
                {participants.map(p => (
                  <div key={p.id} className="flex flex-col items-center gap-2">
                    <Avatar>
                      <AvatarImage src={p.avatar_url} />
                      <AvatarFallback>{p.username?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium">{p.username}</span>
                  </div>
                ))}
              </div>
            </div>

             {/* Itinerary */}
            {trip.itinerary && trip.itinerary.length > 0 && (
              <div>
                <Separator />
                <h3 className="text-xl font-semibold my-4">Itinerary</h3>
                <div className="space-y-4">
                  {trip.itinerary.map((item, index) => (
                    <div key={index} className="flex gap-4 items-start">
                      <div className="text-center font-semibold text-teal-600 w-20">
                        <p>{item.time}</p>
                      </div>
                      <div className="relative pl-6">
                        <div className="absolute top-1 left-0 w-3 h-3 bg-coral-500 rounded-full border-2 border-white"></div>
                        <div className="absolute top-1 left-[5px] w-px h-full bg-gray-200"></div>
                        <h4 className="font-semibold">{item.activity}</h4>
                        <p className="text-sm text-gray-500"><MapPin className="w-3 h-3 inline-block mr-1"/>{item.location}</p>
                        <p className="text-sm text-gray-600 mt-1">{item.notes}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <Icon className="w-5 h-5 text-gray-500 mt-1" />
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="font-semibold text-gray-800">{value}</p>
    </div>
  </div>
);