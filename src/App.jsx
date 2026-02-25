import React, { useState } from 'react';
import { Search, Filter, AlertCircle, History, User, Lock, Database, LogOut } from 'lucide-react';
import db from './data.json';

export default function DemoApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  
  // Filters State
  const [filters, setFilters] = useState({
    gender: 'All',
    hasPets: 'All',
    minSalary: 0,
    excludeTopic: '',
    nicotine: 'All'
  });

  // 1. Authentication Check
  if (!isAuthenticated) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-900">
        <div className="bg-white p-8 rounded-2xl shadow-2xl w-96">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-100 p-4 rounded-full text-blue-600">
              <Lock size={40} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-center mb-2">Researcher Portal</h2>
          <p className="text-gray-500 text-center mb-8">Please enter the demo password</p>
          <input 
            type="password" 
            placeholder="Password" 
            className="w-full p-3 border rounded-lg mb-4 outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => setPassword(e.target.value)}
          />
          <button 
            onClick={() => password === "demo2024" ? setIsAuthenticated(true) : alert("Wrong password! Hint: demo2024")}
            className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-700 transition"
          >
            Login to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // 2. Complex Filtering Logic
  const filteredParticipants = db.participants.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.email.includes(searchTerm) || p.phone.includes(searchTerm);
    
    const matchesGender = filters.gender === 'All' || p.gender === filters.gender;
    const matchesPets = filters.hasPets === 'All' || p.hasPets === (filters.hasPets === 'Yes');
    const matchesSalary = p.salary >= filters.minSalary;
    const matchesNicotine = filters.nicotine === 'All' || p.nicotineUser === (filters.nicotine === 'User');
    
    const pastTopics = p.pastStudies.map(id => db.projects.find(proj => proj.id === id)?.topic);
    const notExcluded = !filters.excludeTopic || !pastTopics.includes(filters.excludeTopic);

    return matchesSearch && matchesGender && matchesPets && matchesSalary && notExcluded && matchesNicotine;
  });

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar: Query Builder */}
      <aside className="w-80 bg-white border-r border-slate-200 p-6 overflow-y-auto">
        <div className="flex items-center gap-2 mb-8 text-blue-600">
          <Database size={24} />
          <h2 className="text-xl font-bold tracking-tight">Query Engine</h2>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Demographics</label>
            <select className="w-full border border-slate-200 rounded-lg p-2 bg-slate-50" 
                    onChange={(e) => setFilters({...filters, gender: e.target.value})}>
              <option>All Genders</option>
              <option>Male</option>
              <option>Female</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Min Salary: ${filters.minSalary.toLocaleString()}</label>
            <input type="range" min="0" max="150000" step="5000" className="w-full"
                   onChange={(e) => setFilters({...filters, minSalary: parseInt(e.target.value)})} />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Lifestyle</label>
            <div className="flex flex-col gap-2">
              <select className="border rounded-lg p-2" onChange={(e) => setFilters({...filters, hasPets: e.target.value})}>
                <option value="All">All Pet Status</option>
                <option value="Yes">Has Pets</option>
                <option value="No">No Pets</option>
              </select>
              <select className="border rounded-lg p-2" onChange={(e) => setFilters({...filters, nicotine: e.target.value})}>
                <option value="All">Nicotine (Any)</option>
                <option value="User">Nicotine User</option>
                <option value="Non-User">Non-User</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t">
            <label className="block text-xs font-bold text-red-500 uppercase tracking-wider mb-2">Smart Exclusion</label>
            <input 
              type="text" 
              placeholder="Exclude past topic (e.g. Automotive)" 
              className="w-full border border-red-100 rounded-lg p-2 bg-red-50 text-sm"
              onChange={(e) => setFilters({...filters, excludeTopic: e.target.value})} 
            />
          </div>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="flex-1 flex flex-col">
        <header className="bg-white border-b border-slate-200 p-4 flex justify-between items-center shadow-sm">
          <div className="relative w-1/2">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Recruiter Search: Name, Email, Phone..." 
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-full w-full focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={() => setIsAuthenticated(false)} className="text-slate-400 hover:text-red-500 transition">
            <LogOut size={20} />
          </button>
        </header>

        <div className="p-8 overflow-y-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Search Results</h1>
            <p className="text-slate-500">{filteredParticipants.length} qualified participants found</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredParticipants.map(person => (
              <div 
                key={person.id} 
                onClick={() => setSelectedParticipant(person)}
                className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-xl cursor-pointer transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg group-hover:text-blue-600 transition-colors">{person.name}</h3>
                    <p className="text-xs text-slate-400 font-mono uppercase">{person.id}</p>
                  </div>
                  {person.isFrequentNoShow && (
                    <div className="bg-red-100 text-red-600 p-1 rounded-full px-2 text-[10px] font-bold flex items-center gap-1">
                      <AlertCircle size={12}/> NO-SHOW RISK
                    </div>
                  )}
                </div>
                
                <div className="space-y-2 mb-4 text-sm text-slate-600">
                  <p>📍 {person.city}, {person.state}</p>
                  <p>💰 ${person.salary.toLocaleString()}/yr</p>
                </div>

                <div className="flex flex-wrap gap-2">
                   <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded uppercase tracking-tighter">{person.carBrand}</span>
                   {person.isSpanishSpeaker && <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-1 rounded uppercase tracking-tighter">Bilingual</span>}
                   {person.hasPets && <span className="text-[10px] font-bold bg-purple-100 text-purple-700 px-2 py-1 rounded uppercase tracking-tighter">Pet Owner</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Profile Slide-over */}
      {selectedParticipant && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 flex justify-end">
          <div className="w-[450px] bg-white h-full shadow-2xl animate-in slide-in-from-right duration-300 p-8 overflow-y-auto">
            <button onClick={() => setSelectedParticipant(null)} className="mb-8 text-slate-400 hover:text-black flex items-center gap-2 text-sm font-medium">
              ← Back to Results
            </button>

            <div className="flex items-center gap-5 mb-10">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                {selectedParticipant.name[0]}
              </div>
              <div>
                <h2 className="text-3xl font-bold">{selectedParticipant.name}</h2>
                <p className="text-slate-500">{selectedParticipant.email}</p>
                <p className="text-slate-500">{selectedParticipant.phone}</p>
              </div>
            </div>

            <div className="space-y-8">
              <section>
                <h4 className="flex items-center gap-2 font-bold text-slate-400 uppercase text-xs tracking-[0.2em] mb-4">Internal Notes</h4>
                <div className="space-y-2">
                  {selectedParticipant.notes.map((n, i) => (
                    <div key={i} className="bg-amber-50 border-l-4 border-amber-400 p-3 text-sm text-amber-900 rounded-r-lg italic">
                      "{n}"
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h4 className="flex items-center gap-2 font-bold text-slate-400 uppercase text-xs tracking-[0.2em] mb-4">Study Participation History</h4>
                <div className="space-y-3">
                  {selectedParticipant.pastStudies.map(studyId => {
                    const project = db.projects.find(p => p.id === studyId);
                    return (
                      <div key={studyId} className="p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition">
                        <div className="flex justify-between items-center mb-1">
                          <p className="font-bold text-blue-600">{project.name}</p>
                          <span className="text-xs font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded">${project.incentive}</span>
                        </div>
                        <p className="text-sm text-slate-600 italic">Topic: {project.topic}</p>
                        <p className="text-[10px] text-slate-400 mt-2 uppercase font-bold tracking-widest">{project.client} • {project.date}</p>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}