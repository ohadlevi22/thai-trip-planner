# 🇹🇭 Thai Trip Planner

An intelligent trip planning application for Thailand adventures, featuring AI-powered recommendations, real-time collaboration, and seamless activity management.

![React](https://img.shields.io/badge/React-19.1.1-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9-blue)
![Firebase](https://img.shields.io/badge/Firebase-Realtime-orange)
![Claude AI](https://img.shields.io/badge/Claude-AI-purple)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.0-blue.svg)

## 🌟 Features

### Core Functionality
- **Dashboard**: Overview of your entire trip with key statistics and quick actions
- **Destinations Management**: Add, edit, and manage multiple Thai destinations
- **Activities Browser**: Discover and plan activities with pre-loaded recommendations for major Thai cities
- **Day-by-Day Itinerary**: Detailed daily planning with drag-and-drop scheduling
- **Budget Tracker**: Comprehensive expense tracking with category breakdowns

### Key Highlights
- 🤖 **AI Travel Assistant**: Powered by Claude AI for personalized recommendations
- 💾 **Smart Activity Saving**: Save recommendations directly from chat to your itinerary
- ☁️ **Real-time Sync**: Firebase integration for instant updates across devices
- 📱 **Mobile-Responsive**: Works perfectly on all devices
- 🎨 **Thai-Inspired Design**: Beautiful color scheme reflecting Thai culture
- 🏛️ **Pre-loaded Activities**: Includes popular attractions for major Thai cities
- ⭐ **Must-Do Recommendations**: Highlighted activities you shouldn't miss
- 💰 **Budget Management**: Track expenses by category and destination
- 📅 **Smart Scheduling**: Plan your days with time and cost estimates
- 🔄 **Offline Support**: Local storage with automatic cloud sync

## 🚀 Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd thai-trip-planner
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Layout.tsx      # Main app layout with navigation
│   ├── Dashboard.tsx   # Trip overview dashboard
│   ├── Destinations.tsx # Destination management
│   ├── Activities.tsx  # Activity browser and management
│   ├── Itinerary.tsx   # Day-by-day planning
│   └── Budget.tsx      # Budget tracking
├── context/            # React Context for state management
│   └── TripContext.tsx # Main trip state and actions
├── data/               # Sample data and constants
│   └── sampleData.ts   # Pre-loaded Thai activities
├── types/              # TypeScript type definitions
│   └── index.ts        # App-wide type definitions
├── utils/              # Utility functions
│   └── storage.ts      # Local storage utilities
└── styles/
    └── index.css       # Global styles with Tailwind CSS
```

## 🎯 Usage Guide

### 1. Getting Started
- The app comes with sample data showing a trip to Bangkok, Phuket, and Chiang Mai
- You can edit this data or start fresh by clearing destinations

### 2. Adding Destinations
- Go to **Destinations** page
- Click "Add Destination"
- Enter destination name, dates, and budget
- Hotel information can be added and edited for each destination

### 3. Planning Activities
- Visit the **Activities** page
- Select a destination to see both your planned activities and suggested ones
- Popular activities for Bangkok, Phuket, and Chiang Mai are pre-loaded
- Click "Add to Plan" to include suggested activities
- Mark activities as completed as you go

### 4. Creating Your Itinerary
- Use the **Itinerary** page to schedule activities by day
- Drag activities from the sidebar or click "Add to Schedule"
- View daily summaries including total cost and duration
- Navigate between days using the calendar sidebar

### 5. Budget Tracking
- The **Budget** page shows comprehensive expense breakdown
- View spending by category (temples, food, shopping, etc.)
- Track budget vs. actual spending per destination
- Get helpful cost-saving tips specific to Thailand

## 🌴 Pre-loaded Content

The app includes curated activities for major Thai destinations:

### Bangkok
- Grand Palace & Wat Phra Kaew
- Wat Arun (Temple of Dawn)
- Chatuchak Weekend Market
- Street Food Tour in Chinatown
- Khao San Road Night Market
- Chao Phraya River Cruise
- Jim Thompson House
- Floating Market day trips

### Phuket
- Patong Beach
- Phi Phi Islands Day Trip
- Big Buddha Temple
- Old Phuket Town Walking Tour
- Thai Cooking Class
- Bangla Road Nightlife
- Elephant Sanctuary Visit
- Sunset at Promthep Cape

### Chiang Mai
- Doi Suthep Temple
- Sunday Walking Street Market
- Elephant Nature Park
- Old City Temple Hopping
- Night Bazaar Shopping
- Doi Inthanon National Park
- Traditional Thai Massage
- Khantoke Dinner Show

## 💡 Tips for Using the App

1. **Start with Destinations**: Add your destinations first with accurate dates
2. **Explore Activities**: Browse the pre-loaded suggestions for inspiration
3. **Plan Realistically**: Consider travel time between activities
4. **Set Budgets**: Use the budget feature to track expenses by category
5. **Stay Flexible**: The itinerary can be easily modified as plans change

## 🛠️ Technical Details

### Tech Stack
- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom Thai-inspired theme
- **Routing**: React Router DOM
- **State Management**: React Context API
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **Storage**: Browser Local Storage

### Color Scheme
The app uses a carefully selected color palette inspired by Thai culture:
- **Thai Gold**: #FFD700 (temples and highlights)
- **Thai Red**: #DC143C (primary actions)
- **Thai Blue**: #003DA5 (information)
- **Thai Sunset**: #FF6B35 (warnings and secondary actions)
- **Thai Emerald**: #50C878 (success states)

### Data Persistence
- All trip data is automatically saved to browser local storage
- No server or internet connection required after initial load
- Data persists between browser sessions
- Export/import functionality for backup (can be extended)

## 🚧 Future Enhancements

Potential features for future versions:
- 🗺️ Interactive maps integration
- 🌤️ Weather information for destinations
- ✈️ Flight and accommodation booking integration
- 👥 Multi-traveler collaboration
- 📱 Progressive Web App (PWA) support
- 🔄 Cloud synchronization
- 📊 Advanced analytics and trip reports
- 🎯 AI-powered activity recommendations
- 💬 Integration with travel forums and reviews

## 🤝 Contributing

This is a prototype application. Suggestions and improvements are welcome!

## 📄 License

This project is created for educational and demonstration purposes.

---

**Happy travels and enjoy planning your Thai adventure! 🇹🇭 ✈️**