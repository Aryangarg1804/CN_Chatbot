/**
 * HOME PAGE
 * 
 * Main landing page with chatbot integration
 */

import Chatbot from '../components/Chatbot';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center max-w-4xl mx-auto">
          {/* Logo/Brand */}
          <div className="mb-8">
            <h1 className="text-6xl font-bold bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-transparent mb-4">
              Coding Ninja
            </h1>
            <p className="text-xl text-gray-600">
              Master Programming Skills with Expert Guidance
            </p>
          </div>

          {/* Main Content */}
          <div className="bg-white rounded-3xl shadow-xl p-12 mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Welcome to Coding Ninja Learning Platform
            </h2>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Learn Data Structures, Algorithms, Web Development, and more from industry experts.
              Get personalized mentorship, placement assistance, and join a community of 100,000+ learners.
            </p>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="p-6 bg-indigo-50 rounded-2xl">
                <div className="text-4xl mb-3">📚</div>
                <h3 className="font-semibold text-gray-800 mb-2">Expert Courses</h3>
                <p className="text-sm text-gray-600">
                  Comprehensive courses designed by industry professionals
                </p>
              </div>
              
              <div className="p-6 bg-green-50 rounded-2xl">
                <div className="text-4xl mb-3">💼</div>
                <h3 className="font-semibold text-gray-800 mb-2">Placement Support</h3>
                <p className="text-sm text-gray-600">
                  Get placed in top companies with our dedicated assistance
                </p>
              </div>
              
              <div className="p-6 bg-purple-50 rounded-2xl">
                <div className="text-4xl mb-3">🎯</div>
                <h3 className="font-semibold text-gray-800 mb-2">Hands-on Learning</h3>
                <p className="text-sm text-gray-600">
                  Practice with real-world projects and coding challenges
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="bg-gradient-to-r from-primary to-indigo-600 text-white p-8 rounded-2xl">
              <h3 className="text-2xl font-bold mb-3">Have Questions?</h3>
              <p className="mb-4">
                Chat with our AI assistant to learn more about our courses, pricing, and how we can help you achieve your goals!
              </p>
              <div className="flex items-center justify-center gap-2 text-yellow-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                </svg>
                <span className="font-semibold">Click the chat button below to get started!</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 animate-bounce" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="grid md:grid-cols-4 gap-6 text-center">
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <div className="text-3xl font-bold text-primary mb-2">100K+</div>
              <div className="text-gray-600">Students</div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <div className="text-3xl font-bold text-primary mb-2">700+</div>
              <div className="text-gray-600">Hiring Partners</div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <div className="text-3xl font-bold text-primary mb-2">50+</div>
              <div className="text-gray-600">Expert Mentors</div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <div className="text-3xl font-bold text-primary mb-2">24/7</div>
              <div className="text-gray-600">Support</div>
            </div>
          </div>
        </div>
      </div>

      {/* Chatbot Component */}
      <Chatbot />
    </main>
  );
}
