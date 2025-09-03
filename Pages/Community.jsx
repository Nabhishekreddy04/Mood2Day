
import React, { useState, useEffect, useCallback } from "react";
import { User, FriendRequest, Trip } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  Users, 
  UserPlus, 
  MapPin, 
  Heart,
  Check,
  X,
  Send
} from "lucide-react";
import { motion } from "framer-motion";

export default function Community() {
  const [currentUser, setCurrentUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [friends, setFriends] = useState([]); // New state for friends
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);

  // Memoize filterUsers using useCallback
  const filterUsers = useCallback(() => {
    if (!searchQuery.trim()) {
      setFilteredUsers(allUsers);
      return;
    }
    
    const query = searchQuery.toLowerCase();
    const filtered = allUsers.filter(user =>
      user.username?.toLowerCase().includes(query) ||
      user.location?.toLowerCase().includes(query) ||
      user.interests?.some(interest => interest.toLowerCase().includes(query))
    );
    setFilteredUsers(filtered);
  }, [searchQuery, allUsers]); // Dependencies for useCallback

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [filterUsers]); // Depend on the memoized filterUsers

  const loadData = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
      
      const users = await User.list();
      const otherUsers = users.filter(u => u.id !== user.id);
      setAllUsers(otherUsers);
      
      // Load friend requests received
      const receivedRequests = await FriendRequest.filter({ receiver_id: user.id, status: 'pending' });
      setFriendRequests(receivedRequests);
      
      // Load friend requests sent
      const sentRequestsList = await FriendRequest.filter({ sender_id: user.id });
      setSentRequests(sentRequestsList);
      
      // Load friends (accepted requests)
      const acceptedSent = await FriendRequest.filter({ sender_id: user.id, status: 'accepted' });
      const acceptedReceived = await FriendRequest.filter({ receiver_id: user.id, status: 'accepted' });
      
      const friendIds = [
        ...acceptedSent.map(req => req.receiver_id),
        ...acceptedReceived.map(req => req.sender_id)
      ];
      
      // Ensure unique friend IDs. The map functions already ensure currentUser.id is not included.
      const uniqueFriendIds = [...new Set(friendIds)];
      
      const friendsList = users.filter(u => uniqueFriendIds.includes(u.id));
      setFriends(friendsList);
    } catch (error) {
      console.error("Error loading community data:", error);
    }
  };

  const sendFriendRequest = async (userId) => {
    try {
      await FriendRequest.create({
        sender_id: currentUser.id,
        receiver_id: userId,
        message: "Let's explore together!"
      });
      
      // Update sent requests list
      const updatedSentRequests = await FriendRequest.filter({ sender_id: currentUser.id });
      setSentRequests(updatedSentRequests);
    } catch (error) {
      console.error("Error sending friend request:", error);
    }
  };

  const handleFriendRequest = async (requestId, status) => {
    try {
      await FriendRequest.update(requestId, { status });
      
      // Reload all data to update stats including friends list
      loadData();
      
      // Trigger layout stats refresh if needed for other components
      window.dispatchEvent(new CustomEvent('tripUpdated'));
    } catch (error) {
      console.error("Error handling friend request:", error);
    }
  };

  const getRequestStatus = (userId) => {
    // Check if the user is already a friend
    if (friends.some(friend => friend.id === userId)) {
      return { status: 'accepted' };
    }
    // Otherwise, check for pending or rejected requests from current user
    return sentRequests.find(req => req.receiver_id === userId);
  };

  const getUserById = (userId) => {
    return allUsers.find(u => u.id === userId);
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-coral-500 bg-clip-text text-transparent mb-4">
            Community
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Connect with fellow adventurers and plan amazing trips together
          </p>
        </motion.div>

        <Tabs defaultValue="discover" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="discover" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              Discover People
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              Friend Requests
              {friendRequests.length > 0 && (
                <Badge className="bg-coral-500 text-white text-xs">
                  {friendRequests.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="friends" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              My Friends ({friends.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="discover">
            <div className="space-y-6">
              {/* Search */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      placeholder="Search by username, location, or interests..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 text-lg border-gray-200 focus:border-teal-400 focus:ring-teal-400"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Users Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredUsers.map((user, index) => (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="group hover:shadow-xl transition-all duration-300 bg-white/90 backdrop-blur-sm border-0 overflow-hidden">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <Avatar className="w-16 h-16">
                            <AvatarImage src={user.avatar_url} />
                            <AvatarFallback className="bg-gradient-to-r from-purple-400 to-pink-400 text-white text-lg">
                              {user.username?.charAt(0)?.toUpperCase() || 'U'}
                            </AvatarFallback>
                          </Avatar>

                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-lg text-gray-900 mb-1">
                              {user.username || 'Anonymous'}
                            </h3>
                            
                            {user.location && (
                              <div className="flex items-center gap-1 text-gray-600 text-sm mb-2">
                                <MapPin className="w-3 h-3" />
                                <span>{user.location}</span>
                              </div>
                            )}

                            {user.bio && (
                              <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                                {user.bio}
                              </p>
                            )}

                            {user.travel_style && (
                              <Badge className="bg-teal-100 text-teal-800 text-xs mb-3">
                                {user.travel_style}
                              </Badge>
                            )}

                            {user.interests && user.interests.length > 0 && (
                              <div className="flex flex-wrap gap-1 mb-4">
                                {user.interests.slice(0, 3).map(interest => (
                                  <Badge key={interest} variant="outline" className="text-xs">
                                    {interest}
                                  </Badge>
                                ))}
                                {user.interests.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{user.interests.length - 3}
                                  </Badge>
                                )}
                              </div>
                            )}

                            <div className="flex gap-2">
                              {(() => {
                                const requestStatus = getRequestStatus(user.id);
                                if (requestStatus) {
                                  return (
                                    <Badge variant="outline" className="text-xs">
                                      {requestStatus.status === 'pending' ? 'Request Sent' : 
                                       requestStatus.status === 'accepted' ? 'Friends' : 'Declined'}
                                    </Badge>
                                  );
                                }
                                return (
                                  <Button
                                    size="sm"
                                    onClick={() => sendFriendRequest(user.id)}
                                    className="bg-gradient-to-r from-teal-500 to-coral-500 hover:from-teal-600 hover:to-coral-600 text-white"
                                  >
                                    <UserPlus className="w-3 h-3 mr-1" />
                                    Connect
                                  </Button>
                                );
                              })()}
                              
                              <Button size="sm" variant="outline">
                                <Send className="w-3 h-3 mr-1" />
                                Message
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              {filteredUsers.length === 0 && (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">
                    {searchQuery ? 'No users found matching your search' : 'No users found'}
                  </p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="requests">
            <div className="space-y-4">
              {friendRequests.map((request) => {
                const sender = getUserById(request.sender_id);
                if (!sender) return null;

                return (
                  <motion.div
                    key={request.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={sender.avatar_url} />
                              <AvatarFallback className="bg-gradient-to-r from-blue-400 to-purple-400 text-white">
                                {sender.username?.charAt(0)?.toUpperCase() || 'U'}
                              </AvatarFallback>
                            </Avatar>

                            <div>
                              <h4 className="font-semibold text-gray-900">
                                {sender.username || 'Anonymous'}
                              </h4>
                              <p className="text-sm text-gray-600">
                                {request.message || 'Wants to be your travel buddy'}
                              </p>
                              {sender.location && (
                                <div className="flex items-center gap-1 text-gray-500 text-xs mt-1">
                                  <MapPin className="w-3 h-3" />
                                  <span>{sender.location}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleFriendRequest(request.id, 'accepted')}
                              className="bg-green-500 hover:bg-green-600 text-white"
                            >
                              <Check className="w-4 h-4 mr-1" />
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleFriendRequest(request.id, 'rejected')}
                              className="border-red-200 text-red-600 hover:bg-red-50"
                            >
                              <X className="w-4 h-4 mr-1" />
                              Decline
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}

              {friendRequests.length === 0 && (
                <div className="text-center py-12">
                  <UserPlus className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No pending friend requests</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="friends">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {friends.map((friend, index) => (
                <motion.div
                  key={friend.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <Avatar className="w-16 h-16">
                          <AvatarImage src={friend.avatar_url} />
                          <AvatarFallback className="bg-gradient-to-r from-green-400 to-blue-400 text-white text-lg">
                            {friend.username?.charAt(0)?.toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-lg text-gray-900 mb-1">
                            {friend.username || 'Anonymous'}
                          </h3>
                          
                          {friend.location && (
                            <div className="flex items-center gap-1 text-gray-600 text-sm mb-2">
                              <MapPin className="w-3 h-3" />
                              <span>{friend.location}</span>
                            </div>
                          )}

                          {friend.travel_style && (
                            <Badge className="bg-green-100 text-green-800 text-xs mb-3">
                              {friend.travel_style}
                            </Badge>
                          )}

                          <Button size="sm" variant="outline" className="w-full">
                            <Send className="w-3 h-3 mr-1" />
                            Send Message
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            
            {friends.length === 0 && (
              <div className="text-center py-12">
                <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">Your friends will appear here once you connect with people</p>
                <p className="text-sm text-gray-400">Start by discovering people in the community!</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
