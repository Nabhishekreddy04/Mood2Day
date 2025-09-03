import React, { useState, useEffect } from "react";
import { User, FriendRequest, TripInvite } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Send, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function InviteFriendsModal({ isOpen, onClose, tripId }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [friends, setFriends] = useState([]);
  const [selectedFriends, setSelectedFriends] = useState([]);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadFriends();
    }
  }, [isOpen]);

  const loadFriends = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      const sent = await FriendRequest.filter({ sender_id: user.id, status: 'accepted' });
      const received = await FriendRequest.filter({ receiver_id: user.id, status: 'accepted' });
      
      const friendIds = [
        ...sent.map(req => req.receiver_id),
        ...received.map(req => req.sender_id)
      ];
      const uniqueFriendIds = [...new Set(friendIds)];

      if (uniqueFriendIds.length > 0) {
        const friendsList = await User.filter({ id: { $in: uniqueFriendIds } });
        setFriends(friendsList);
      }
    } catch (error) {
      console.error("Error loading friends:", error);
    }
  };

  const handleSelectFriend = (friendId) => {
    setSelectedFriends(prev => 
      prev.includes(friendId)
        ? prev.filter(id => id !== friendId)
        : [...prev, friendId]
    );
  };

  const sendInvites = async () => {
    setIsSending(true);
    try {
      const invites = selectedFriends.map(friendId => ({
        trip_id: tripId,
        sender_id: currentUser.id,
        receiver_id: friendId,
        message: `You're invited to a trip!`
      }));

      await TripInvite.bulkCreate(invites);
      alert("Invites sent successfully!");
      onClose();
      setSelectedFriends([]);
    } catch (error) {
      console.error("Error sending invites:", error);
      alert("Failed to send invites.");
    }
    setIsSending(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Invite Friends
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
              {friends.length > 0 ? friends.map(friend => (
                <div 
                  key={friend.id} 
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer"
                  onClick={() => handleSelectFriend(friend.id)}
                >
                  <Checkbox checked={selectedFriends.includes(friend.id)} />
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={friend.avatar_url} />
                    <AvatarFallback>{friend.username?.charAt(0) || 'U'}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{friend.username}</span>
                </div>
              )) : (
                <p className="text-gray-500 text-center">You have no friends to invite yet.</p>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button onClick={sendInvites} disabled={selectedFriends.length === 0 || isSending}>
                <Send className="w-4 h-4 mr-2" />
                {isSending ? 'Sending...' : `Send Invites (${selectedFriends.length})`}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}