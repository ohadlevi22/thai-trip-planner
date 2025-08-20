import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { TripProvider } from './context/TripContext';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Destinations from './components/Destinations';
import Activities from './components/Activities';
import Itinerary from './components/Itinerary';
import Budget from './components/Budget';
import TripView from './components/TripView';
import FirestoreDebug from './components/FirestoreDebug';

function App() {
  return (
    <TripProvider>
      <Router>
        <Routes>
          {/* Shared trip route (without layout for full-page experience) */}
          <Route path="/trip/:tripId" element={<TripView />} />
          
          {/* Regular app routes with layout */}
          <Route path="/*" element={
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/destinations" element={<Destinations />} />
                <Route path="/activities/:destinationId?" element={<Activities />} />
                <Route path="/itinerary" element={<Itinerary />} />
                <Route path="/budget" element={<Budget />} />
                <Route path="/firestore" element={<FirestoreDebug />} />
              </Routes>
            </Layout>
          } />
        </Routes>
      </Router>
    </TripProvider>
  );
}

export default App;
