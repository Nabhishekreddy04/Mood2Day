import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User, Trip, Availability, FriendRequest } from "@/entities/all";
import {
    MapPin,
    Users,
    PlusCircle,
    Compass,
    User as UserIcon,
    Heart,
    Bell,
    Search,
    Settings,
    Palette,
    TrendingUp
} from "lucide-react";
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    SidebarFooter,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import AvailabilityDropdown from "./components/layout/AvailabilityDropdown";

const themes = [
    { id: "default", name: "Ocean Breeze", primary: "teal", secondary: "coral" },
    { id: "sunset", name: "Sunset Vibes", primary: "orange", secondary: "pink" },
    { id: "forest", name: "Forest Green", primary: "green", secondary: "lime" },
    { id: "royal", name: "Royal Purple", primary: "purple", secondary: "indigo" },
    { id: "night", name: "Night Sky", primary: "blue", secondary: "cyan" }
];

const navigationItems = [{
        title: "Discover",
        url: createPageUrl("Dashboard"),
        icon: Compass,
        color: "text-primary-600"
    },
    {
        title: "Create Trip",
        url: createPageUrl("CreateTrip"),
        icon: PlusCircle,
        color: "text-secondary-500"
    },
    {
        title: "My Trips",
        url: createPageUrl("MyTrips"),
        icon: MapPin,
        color: "text-purple-500"
    },
    {
        title: "Community",
        url: createPageUrl("Community"),
        icon: Users,
        color: "text-blue-500"
    },
    {
        title: "Profile",
        url: createPageUrl("Profile"),
        icon: UserIcon,
        color: "text-green-500"
    }
];

export default function Layout({ children, currentPageName }) {
    const location = useLocation();
    const [currentUser, setCurrentUser] = useState(null);
    const [currentTheme, setCurrentTheme] = useState("default");
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [stats, setStats] = useState({
        activeTrips: 0,
        friends: 0,
        completedTrips: 0,
        upcomingAvailability: 0
    });

    useEffect(() => {
        loadUser();
        loadStats();
    }, []);

    useEffect(() => {
        applyTheme(currentTheme, isDarkMode);
    }, [currentTheme, isDarkMode]);

    const loadUser = async() => {
        try {
            const user = await User.me();
            setCurrentUser(user);
        } catch (error) {
            console.error("Error loading user:", error);
        }
    };

    const loadStats = async() => {
        try {
            const user = await User.me();

            // Get active trips (user created or participating)
            const allTrips = await Trip.list();
            const userTrips = allTrips.filter(trip =>
                trip.created_by === user.email || trip.participants ? .includes(user.id)
            );

            const today = new Date().toISOString().split('T')[0];
            const activeTrips = userTrips.filter(trip => trip.date >= today);
            const completedTrips = userTrips.filter(trip => trip.date < today);

            // Get accepted friend requests (both sent and received)
            const sentRequests = await FriendRequest.filter({ sender_id: user.id, status: 'accepted' });
            const receivedRequests = await FriendRequest.filter({ receiver_id: user.id, status: 'accepted' });
            const totalFriends = sentRequests.length + receivedRequests.length;

            // Get upcoming availability
            const availabilities = await Availability.filter({
                user_id: user.id,
                is_active: true
            });
            const upcomingAvailability = availabilities.filter(av => av.date >= today);

            setStats({
                activeTrips: activeTrips.length,
                friends: totalFriends,
                completedTrips: completedTrips.length,
                upcomingAvailability: upcomingAvailability.length
            });
        } catch (error) {
            console.error("Error loading stats:", error);
        }
    };

    const applyTheme = (themeId, dark) => {
        const theme = themes.find(t => t.id === themeId);
        const root = document.documentElement;

        if (theme) {
            root.className = `theme-${themeId} ${dark ? 'dark' : ''}`;
        }
    };

    return ( <
        SidebarProvider >
        <
        style jsx > { `
        .theme-default {
          --primary-50: #f0fdfa;
          --primary-500: #14b8a6;
          --primary-600: #0d9488;
          --secondary-50: #fef7f4;
          --secondary-500: #ef7350;
        }
        .theme-sunset {
          --primary-50: #fff7ed;
          --primary-500: #f97316;
          --primary-600: #ea580c;
          --secondary-50: #fdf2f8;
          --secondary-500: #ec4899;
        }
        .theme-forest {
          --primary-50: #f0fdf4;
          --primary-500: #22c55e;
          --primary-600: #16a34a;
          --secondary-50: #f7fee7;
          --secondary-500: #84cc16;
        }
        .theme-royal {
          --primary-50: #faf5ff;
          --primary-500: #a855f7;
          --primary-600: #9333ea;
          --secondary-50: #eef2ff;
          --secondary-500: #6366f1;
        }
        .theme-night {
          --primary-50: #eff6ff;
          --primary-500: #3b82f6;
          --primary-600: #2563eb;
          --secondary-50: #ecfeff;
          --secondary-500: #06b6d4;
        }
        
        .gradient-bg {
          background: linear-gradient(135deg, var(--primary-50) 0%, var(--secondary-50) 100%);
        }
        
        .glass-effect {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .dark .glass-effect {
          background: rgba(0, 0, 0, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
      ` } < /style> <
        div className = "min-h-screen flex w-full gradient-bg" >
        <
        Sidebar className = "glass-effect border-r-0" >
        <
        SidebarHeader className = "border-b border-white/20 p-6" >
        <
        div className = "flex items-center gap-3" >
        <
        div className = "w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center shadow-lg" >
        <
        Compass className = "w-6 h-6 text-white" / >
        <
        /div> <
        div >
        <
        h2 className = "text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent" >
        MoodTrip <
        /h2> <
        p className = "text-xs text-gray-500" > Social Adventure Planner < /p> <
        /div> <
        /div> <
        /SidebarHeader>

        <
        SidebarContent className = "p-4" >
        <
        nav className = "space-y-2 mb-6" > {
            navigationItems.map((item) => ( <
                Link key = { item.title }
                to = { item.url }
                className = { `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                    location.pathname === item.url 
                      ? 'bg-white/60 shadow-md dark:bg-white/10' 
                      : 'hover:bg-white/30 dark:hover:bg-white/10'
                  }` } >
                <
                item.icon className = { `w-5 h-5 ${item.color} transition-transform group-hover:scale-110` }
                /> <
                span className = "font-medium text-gray-700 dark:text-gray-300" > { item.title } < /span> <
                /Link>
            ))
        } <
        /nav>

        { /* Availability Dropdown */ } <
        div className = "mb-6" >
        <
        AvailabilityDropdown / >
        <
        /div>

        { /* Theme Selector */ } <
        Card className = "mb-6 bg-white/60 dark:bg-white/5 border-0" >
        <
        CardHeader className = "pb-2" >
        <
        CardTitle className = "text-sm flex items-center gap-2" >
        <
        Palette className = "w-4 h-4" / >
        Theme <
        /CardTitle> <
        /CardHeader> <
        CardContent className = "space-y-2" >
        <
        Select value = { currentTheme }
        onValueChange = { setCurrentTheme } >
        <
        SelectTrigger className = "h-8 text-xs" >
        <
        SelectValue / >
        <
        /SelectTrigger> <
        SelectContent > {
            themes.map(theme => ( <
                SelectItem key = { theme.id }
                value = { theme.id }
                className = "text-xs" > { theme.name } <
                /SelectItem>
            ))
        } <
        /SelectContent> <
        /Select> <
        Button variant = "outline"
        size = "sm"
        onClick = {
            () => setIsDarkMode(!isDarkMode) }
        className = "w-full h-8 text-xs" >
        { isDarkMode ? '🌙 Dark' : '☀️ Light' } <
        /Button> <
        /CardContent> <
        /Card>

        { /* Quick Stats - Updated with real data */ } <
        div className = "p-4 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl text-white" >
        <
        div className = "flex items-center gap-2 mb-3" >
        <
        TrendingUp className = "w-4 h-4" / >
        <
        span className = "text-sm font-medium" > Quick Stats < /span> <
        /div> <
        div className = "space-y-2 text-sm" >
        <
        div className = "flex justify-between" >
        <
        span > Active Trips < /span> <
        span className = "font-medium" > { stats.activeTrips } < /span> <
        /div> <
        div className = "flex justify-between" >
        <
        span > Friends < /span> <
        span className = "font-medium" > { stats.friends } < /span> <
        /div> <
        div className = "flex justify-between" >
        <
        span > Completed < /span> <
        span className = "font-medium" > { stats.completedTrips } < /span> <
        /div> <
        div className = "flex justify-between" >
        <
        span > Available Days < /span> <
        span className = "font-medium" > { stats.upcomingAvailability } < /span> <
        /div> <
        /div> <
        /div> <
        /SidebarContent>

        <
        SidebarFooter className = "border-t border-white/20 p-4" >
        <
        div className = "flex items-center gap-3" >
        <
        div className = "w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full flex items-center justify-center" >
        <
        UserIcon className = "w-5 h-5 text-white" / >
        <
        /div> <
        div className = "flex-1 min-w-0" >
        <
        p className = "font-medium text-gray-900 dark:text-gray-100 text-sm truncate" > { currentUser ? .username || 'Adventurer' } <
        /p> <
        p className = "text-xs text-gray-500 truncate" > Ready to explore < /p> <
        /div> <
        Button variant = "ghost"
        size = "icon"
        className = "text-gray-400" >
        <
        Bell className = "w-4 h-4" / >
        <
        /Button> <
        /div> <
        /SidebarFooter> <
        /Sidebar>

        <
        main className = "flex-1 flex flex-col" >
        <
        header className = "bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-white/20 px-6 py-4 md:hidden" >
        <
        div className = "flex items-center justify-between" >
        <
        SidebarTrigger className = "hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors duration-200" / >
        <
        h1 className = "text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent" >
        MoodTrip <
        /h1> <
        Button variant = "ghost"
        size = "icon" >
        <
        Search className = "w-5 h-5" / >
        <
        /Button> <
        /div> <
        /header>

        <
        div className = "flex-1 overflow-auto" > { children } <
        /div> <
        /main> <
        /div> <
        /SidebarProvider>
    );
}