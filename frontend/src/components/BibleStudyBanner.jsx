import React, { useState, useEffect } from 'react';
import { BookOpen, Calendar, Users, Video, Copy, Clock } from 'lucide-react';

const BibleStudyBanner = ({ activeBibleStudy }) => {
  const [timeLeft, setTimeLeft] = useState(null);
  const [isLive, setIsLive] = useState(false);
  
  useEffect(() => {
    if (!activeBibleStudy) return;

    const timer = setInterval(() => {
      // 1. Determine target time from string (Assuming GST/Oman Time UTC+4 for "Gulf time")
      // If parsing fails, default to 8:00 PM GST
      
      const studyDate = new Date(activeBibleStudy.date); // This is usually UTC midnight
      let targetHour = 20; // Default 8 PM
      let targetMinute = 0;

      // Extract time digits
      const timeMatch = activeBibleStudy.time_description?.match(/(\d{1,2})[:.](\d{2})\s*(am|pm)/i);
      
      if (timeMatch) { 
        let [_, h, m, meridiem] = timeMatch;
        h = parseInt(h);
        m = parseInt(m);
        if (meridiem.toLowerCase() === 'pm' && h !== 12) h += 12;
        if (meridiem.toLowerCase() === 'am' && h === 12) h = 0;
        targetHour = h;
        targetMinute = m;
      }

      // Construct Target Date in GST (UTC+4)
      // We create a date object for the event day
      // Valid Format for construction: YYYY-MM-DDTHH:MM:00+04:00
      const isoDate = activeBibleStudy.date.split('T')[0]; // Ensure YYYY-MM-DD
      const pad = (n) => n.toString().padStart(2, '0');
      // Hardcoded +04:00 for Oman/Gulf Standard Time
      const eventISO = `${isoDate}T${pad(targetHour)}:${pad(targetMinute)}:00+04:00`;
      
      const targetTime = new Date(eventISO).getTime();
      const now = new Date().getTime();
      const diffInSeconds = Math.floor((targetTime - now) / 1000);

      // Check logic
      // Live window: starts 15 mins before (900s) and lasts for 2 hours (-7200s)
      const isApproaching = diffInSeconds <= 900 && diffInSeconds > 0;
      const isOngoing = diffInSeconds <= 0 && diffInSeconds > -7200;

      if (isApproaching || isOngoing) {
        setIsLive(true);
        setTimeLeft(null);
      } else if (diffInSeconds > 900) {
        setIsLive(false);
        setTimeLeft(diffInSeconds);
      } else {
        // Event passed
        setIsLive(false);
        setTimeLeft(null);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [activeBibleStudy]);

  const formatTime = (seconds) => {
    if (seconds === null || seconds < 0) return "";
    
    // We already handled large units above, but let's correct logic to be comprehensive
    const d = Math.floor(seconds / (3600 * 24));
    const h = Math.floor((seconds % (3600 * 24)) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    if (d > 0) return `${d} day${d > 1 ? 's' : ''}`;
    if (h > 0) return `${h} hour${h > 1 ? 's' : ''}`;
    
    // Default to MM:SS for < 1 hour
    const pad = (n) => n.toString().padStart(2, '0');
    return `${pad(m)}:${pad(s)}`;
  };

  if (!activeBibleStudy) return null;

  const today = new Date();
  const startOfDay = new Date(today);
  startOfDay.setHours(0, 0, 0, 0);
  const studyDateObj = new Date(activeBibleStudy.date);
  const diffTime = studyDateObj - startOfDay;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // Only render if upcoming/recent (similar to previous logic: -1 to 6 days range)
  if (diffDays < 0 || diffDays > 6) return null;

  const timingData = activeBibleStudy.time_description 
    ? activeBibleStudy.time_description.split('|').map(segment => {
        const parts = segment.split(':');
        let location = 'Global';
        let time = segment.trim();
        
        if (parts.length > 1) {
            // Check if first part looks like a location (contains letters)
            const potentialLoc = parts[0].trim();
            if (isNaN(parseInt(potentialLoc[0]))) { 
                location = potentialLoc;
                time = parts.slice(1).join(':').trim();
            }
        }
        
        // Professionalize & standardize location names
        let flagCode = 'globe'; // Default icon
        if (location.toLowerCase().includes('india') || location.toUpperCase() === 'IST') {
            location = "Indian Time";
            flagCode = 'in';
        } else if (location.toLowerCase().includes('gulf') || location.toLowerCase().includes('oman')) {
            location = "Oman Time"; 
            flagCode = 'om';
        } else if (location.toLowerCase().includes('london') || location.toLowerCase().includes('uk')) {
            location = "London Time";
            flagCode = 'gb';
        } else if (location.toLowerCase().includes('new york') || location.toLowerCase().includes('usa') || location.toLowerCase().includes('us')) {
            location = "New York Time";
            flagCode = 'us';
        }

        return { location, time, flagCode };
    })
    : [];

  return (
    <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white py-8 md:py-10 border-b border-white/10 relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        
        <div className="max-w-6xl mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
            
            {/* Compact Left: Icon + Title + Date */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                <span className="bg-blue-600/20 text-blue-300 text-xs font-bold px-2 py-1 rounded border border-blue-500/20 uppercase tracking-wider">
                    Bible Study
                </span>
                <div className="flex items-center text-gray-300 text-sm">
                    <Calendar className="w-3 h-3 mr-1.5" />
                    {new Date(activeBibleStudy.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </div>
              </div>
              
              <h2 className="text-xl md:text-3xl font-bold text-white mb-1 leading-tight">
                {activeBibleStudy.topic}
              </h2>
              {activeBibleStudy.topic_alternate && (
                <p className="text-blue-200/80 text-base md:text-lg font-serif italic">
                  {activeBibleStudy.topic_alternate}
                </p>
              )}
              
              <div className="mt-3 flex items-center justify-center md:justify-start text-sm text-gray-400">
                <Users className="w-3 h-3 mr-2" />
                Led by <span className="text-gray-200 ml-1 font-medium">{activeBibleStudy.leader}</span>
              </div>
            </div>

            {/* Middle: Vertical Divider on Desktop */}
            <div className="hidden md:block w-px h-24 bg-gradient-to-b from-transparent via-white/10 to-transparent mx-4"></div>

            {/* Right: Timings & Action in a compact row/grid */}
            <div className="flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto">
                {/* Timings - Creative Card Design */}
                <div className="flex flex-col gap-2 min-w-[220px]">
                   <div className="text-[10px] text-blue-400 font-bold uppercase tracking-wider text-center sm:text-left mb-1 opacity-70">
                      Scheduled Times
                   </div>
                   <div className="grid grid-cols-1 gap-2">
                      {timingData.map((t, i) => (
                        <div key={i} className="flex items-center justify-between bg-black/30 border border-white/10 rounded-lg px-3 py-2 backdrop-blur-md hover:bg-white/5 transition-colors group">
                           <div className="flex items-center gap-2">
                             {t.flagCode === 'globe' ? (
                               <span className="text-base">🌍</span>
                             ) : (
                               <img 
                                 src={`https://flagcdn.com/24x18/${t.flagCode}.png`}
                                 srcSet={`https://flagcdn.com/48x36/${t.flagCode}.png 2x`}
                                 width="24" 
                                 height="18" 
                                 alt={t.location}
                                 className="rounded-sm object-cover"
                               />
                             )}
                             <span className="text-xs text-gray-400 font-medium uppercase tracking-wide group-hover:text-gray-300 transition-colors">
                               {t.location}
                             </span>
                           </div>
                           <span className="text-sm font-bold text-white font-mono tracking-tight ml-4">
                             {t.time}
                           </span>
                        </div>
                      ))}
                   </div>
                </div>

                {/* Action Button */}

                {/* Action Button */}
                <div className="flex flex-col gap-2 min-w-[180px]">
                    {activeBibleStudy.meet_link && (
                      <a 
                        href={isLive ? activeBibleStudy.meet_link : undefined}
                        target={isLive ? "_blank" : undefined}
                        rel={isLive ? "noopener noreferrer" : undefined}
                        onClick={(e) => {
                          if (!isLive) {
                            e.preventDefault();
                          }
                        }}
                        className={`w-full flex items-center justify-center px-5 py-2.5 rounded-lg font-bold text-sm transition-all shadow-lg ${
                          isLive 
                            ? "bg-blue-600 hover:bg-blue-500 text-white hover:scale-105 shadow-blue-900/50 cursor-pointer animate-pulse" 
                            : "bg-gray-800 text-gray-400 border border-gray-700 cursor-not-allowed opacity-75"
                        }`}
                      >
                        {isLive ? (
                          <>
                            <Video className="w-4 h-4 mr-2" />
                            Join Live
                          </>
                        ) : (
                          <>
                            {timeLeft !== null ? (
                              <>
                                <Clock className="w-4 h-4 mr-2" />
                                {`Starts in ${formatTime(timeLeft)}`}
                              </>
                            ) : (
                              <span className="text-gray-400 italic">Event Concluded</span>
                            )}
                          </>
                        )}
                      </a>
                    )}
                    
                    {/* Only show Meet Code if Live */}
                    {isLive && activeBibleStudy.meet_code && (
                      <div className="text-xs text-center text-gray-500 font-mono tracking-wider fade-in mt-1">
                        Code: <span className="text-gray-300 select-all">{activeBibleStudy.meet_code}</span>
                      </div>
                    )}
                </div>
            </div>

          </div>
        </div>
    </div>
  );
};

export default BibleStudyBanner;