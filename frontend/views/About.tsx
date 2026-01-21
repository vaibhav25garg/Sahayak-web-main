
import React from 'react';
import { Card } from '../components/Card';

const About: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-in">
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 mb-3 sm:mb-4">About SahayakCircle</h1>
        <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto px-4">
          We are dedicated to bridging the gap between skilled workers and customers who need reliable home services.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-center">
        <div className="order-2 md:order-1">
          <img src="https://picsum.photos/seed/about/800/600" className="rounded-2xl sm:rounded-3xl shadow-2xl w-full h-auto" alt="Working together" />
        </div>
        <div className="space-y-4 sm:space-y-6 order-1 md:order-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-3 sm:mb-4">Our Mission</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              In a rapidly urbanizing world, finding a reliable plumber or electrician can be a nightmare. Simultaneously, thousands of skilled workers struggle to find consistent work. SahayakCircle was born out of a desire to solve this inefficiency.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <Card className="bg-indigo-50 border-none">
              <h3 className="text-sm sm:text-base font-bold text-indigo-900 mb-2">Transparency</h3>
              <p className="text-xs sm:text-sm text-indigo-700">Clear pricing and verified ratings for every professional.</p>
            </Card>
            <Card className="bg-slate-100 border-none">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-2">Empowerment</h3>
              <p className="text-xs sm:text-sm text-slate-700">Helping workers manage their schedules and grow their income.</p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
