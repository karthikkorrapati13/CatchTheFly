import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGame } from '../context';
import { motion, AnimatePresence } from 'motion/react';
import { Bug, Clock, Target, Zap, LogOut } from 'lucide-react';
import { translations } from '../translations';
import { playAIMusic, stopAIMusic, setAIMusicVolume, playSFX } from '../utils/aiMusic';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface Popup {
  id: number;
  x: number;
  y: number;
  text: string;
  type: 'miss' | 'score';
}

export const Gameplay: React.FC = () => {
  const { selectedMode, selectedLevel, setCurrentView, t, addScore, user, setLastScore, language, bgmVolume, sfxVolume, musicEnabled, selectedSong } = useGame();
  
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [flyPos, setFlyPos] = useState({ x: 50, y: 50 });
  const [flyRotation, setFlyRotation] = useState(0);
  const [flySpeed, setFlySpeed] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [popups, setPopups] = useState<Popup[]>([]);
  const [comboPopup, setComboPopup] = useState<{ x: number, y: number, text: string } | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [shake, setShake] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>(0);
  const flyStateRef = useRef({ x: 50, y: 50, vx: 0, vy: 0, targetX: 50, targetY: 50, pauseTime: 0 });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize time based on mode
  useEffect(() => {
    if (selectedMode === 'beginner') setTimeLeft(60);
    else if (selectedMode === 'intermediate') setTimeLeft(90);
    else if (selectedMode === 'advanced') setTimeLeft(100);
  }, [selectedMode]);

  // BGM Setup
  useEffect(() => {
    if (!musicEnabled) {
      stopAIMusic();
      return;
    }
    
    playAIMusic(selectedSong, bgmVolume);
    
    return () => {
      stopAIMusic();
    };
  }, [musicEnabled, selectedSong]);

  useEffect(() => {
    setAIMusicVolume(bgmVolume);
  }, [bgmVolume]);

  // Timer
  useEffect(() => {
    if (isPaused) return;
    if (timeLeft <= 0) {
      endGame();
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isPaused]);

  const endGame = useCallback(() => {
    cancelAnimationFrame(animationRef.current);
    
    let stars = 0;
    if (score > 500) stars = 3;
    else if (score > 200) stars = 2;
    else if (score > 50) stars = 1;

    const finalScore = {
      username: user?.username || 'Guest',
      mode: selectedMode,
      level: selectedLevel,
      score,
      stars,
      timestamp: Date.now()
    };
    
    setLastScore(finalScore);
    addScore(finalScore);
    setCurrentView('result');
  }, [score, selectedMode, selectedLevel, user, addScore, setLastScore, setCurrentView]);

  // Fly AI Movement
  useEffect(() => {
    if (isPaused) {
      cancelAnimationFrame(animationRef.current);
      return;
    }

    // Difficulty Curve
    let speedMultiplier = 1;
    let pauseChance = 0.2;
    let pauseDuration = 1;

    if (selectedMode === 'beginner') {
      speedMultiplier = 0.8 + (selectedLevel * 0.05);
      pauseChance = 0.3;
      pauseDuration = 1.5;
    } else if (selectedMode === 'intermediate') {
      speedMultiplier = 1.5 + (selectedLevel * 0.1);
      pauseChance = 0.15;
      pauseDuration = 0.8;
    } else if (selectedMode === 'advanced') {
      speedMultiplier = 2.5 + (selectedLevel * 0.2);
      pauseChance = 0.05;
      pauseDuration = 0.3;
    }

    let lastTime = performance.now();

    const updateFly = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;
      
      const state = flyStateRef.current;

      if (state.pauseTime > 0) {
        state.pauseTime -= dt;
        setFlySpeed(0);
      } else {
        // Move towards target
        const dx = state.targetX - state.x;
        const dy = state.targetY - state.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 2) {
          // Reached target, pick new one
          state.targetX = 10 + Math.random() * 80;
          state.targetY = 10 + Math.random() * 80;
          
          // Occasional pause based on difficulty
          if (Math.random() < pauseChance) {
            state.pauseTime = pauseDuration * Math.random();
          }
        } else {
          // Smooth movement
          const speed = 20 * speedMultiplier;
          setFlySpeed(speed);
          state.x += (dx / dist) * speed * dt;
          state.y += (dy / dist) * speed * dt;
          
          // Rotation based on movement direction
          const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
          setFlyRotation(angle);
        }
      }

      setFlyPos({ x: state.x, y: state.y });
      animationRef.current = requestAnimationFrame(updateFly);
    };

    animationRef.current = requestAnimationFrame(updateFly);
    return () => cancelAnimationFrame(animationRef.current);
  }, [selectedMode, selectedLevel, isPaused]);

  // Particles update
  useEffect(() => {
    if (isPaused) return;
    let lastTime = performance.now();
    let particleAnim: number;

    const updateParticles = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      setParticles(prev => 
        prev.map(p => ({
          ...p,
          x: p.x + p.vx * dt,
          y: p.y + p.vy * dt,
          life: p.life - dt * 1.5
        })).filter(p => p.life > 0)
      );
      
      particleAnim = requestAnimationFrame(updateParticles);
    };

    particleAnim = requestAnimationFrame(updateParticles);
    return () => cancelAnimationFrame(particleAnim);
  }, [isPaused]);

  const handleCatch = (e: React.PointerEvent) => {
    e.stopPropagation();
    if (isPaused) return;
    
    if (sfxVolume > 0) {
      playSFX('catch', sfxVolume);
    }

    const newCombo = combo + 1;
    setCombo(newCombo);
    
    const points = 10 * newCombo;
    setScore(prev => prev + points);
    setHits(prev => prev + 1);

    // Show score popup
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      
      const newPopup: Popup = { id: Date.now(), x, y, text: `+${points}`, type: 'score' };
      setPopups(prev => [...prev, newPopup]);
      
      setTimeout(() => {
        setPopups(prev => prev.filter(p => p.id !== newPopup.id));
      }, 800);
    }

    // Show combo popup
    if (newCombo > 1) {
      setComboPopup({ x: flyPos.x, y: flyPos.y - 10, text: `${t('combo')} x${newCombo}` });
      setTimeout(() => setComboPopup(null), 1000);
    }

    // Create particles
    const colors = ['#fbbf24', '#f97316', '#ffffff'];
    const newParticles: Particle[] = Array.from({ length: 15 }).map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 20 + Math.random() * 30;
      return {
        id: Date.now() + i,
        x: flyPos.x,
        y: flyPos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    });
    setParticles(prev => [...prev, ...newParticles]);

    // Force fly to jump away immediately
    flyStateRef.current.targetX = 10 + Math.random() * 80;
    flyStateRef.current.targetY = 10 + Math.random() * 80;
    flyStateRef.current.pauseTime = 0;
  };

  const handleMiss = (e: React.PointerEvent) => {
    if (isPaused) return;
    setCombo(0);
    
    if (sfxVolume > 0) {
      playSFX('miss', sfxVolume);
    }

    // Screen shake
    setShake(true);
    setTimeout(() => setShake(false), 300);

    // Show miss popup
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      
      const messages = (translations[language] as any).missMessages || translations['english'].missMessages;
      const msg = messages[Math.floor(Math.random() * messages.length)];
      
      const newPopup: Popup = { id: Date.now(), x, y, text: msg, type: 'miss' };
      setPopups(prev => [...prev, newPopup]);
      
      setTimeout(() => {
        setPopups(prev => prev.filter(p => p.id !== newPopup.id));
      }, 1500);
    }
  };

  return (
    <div className={`flex-1 flex flex-col p-2 sm:p-4 relative overflow-hidden ${shake ? 'animate-shake' : ''}`}>
      {/* HUD */}
      <div className="glass-panel rounded-2xl p-3 sm:p-4 flex flex-wrap justify-between items-center gap-2 sm:gap-4 z-10 shadow-lg shrink-0">
        <div className="flex items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-1 sm:gap-2">
            <Target className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            <span className="font-bold text-sm sm:text-xl">{t('score')}: <span className="text-primary">{score}</span></span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <Bug className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
            <span className="font-bold text-sm sm:text-xl">{t('hits')}: <span className="text-secondary">{hits}</span></span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-1 sm:gap-2 bg-slate-800/80 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-white/10">
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" />
            <span className="font-bold text-xs sm:text-lg whitespace-nowrap">{t('level')} {selectedLevel}</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 bg-primary/20 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-primary/30">
            <Clock className={`w-4 h-4 sm:w-5 sm:h-5 ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-primary'}`} />
            <span className={`font-bold text-sm sm:text-xl ${timeLeft <= 10 ? 'text-red-500' : 'text-white'}`}>
              {timeLeft}s
            </span>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); setIsPaused(true); }}
            className="bg-slate-800 hover:bg-slate-700 text-white p-1.5 sm:p-2 rounded-full border border-white/10 transition-colors"
            title="Leave Game"
          >
            <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Game Area */}
      <div 
        className="relative flex-1 mt-2 sm:mt-4 rounded-3xl overflow-hidden touch-none"
        ref={containerRef}
        onPointerDown={handleMiss}
      >
        
        {/* Fly Shadow */}
        <div 
          className="fly-shadow"
          style={{ 
            left: `${flyPos.x}%`, 
            top: `calc(${flyPos.y}% + 20px)`,
            opacity: Math.max(0.1, 0.4 - (flySpeed / 200)),
            transform: `translate(-50%, -50%) scaleX(${1 + (flySpeed / 100)})`
          }}
        />

        {/* Fly */}
        <div 
          className="absolute w-24 h-24 -ml-12 -mt-12 pointer-events-auto cursor-crosshair group flex items-center justify-center touch-none"
          style={{ 
            left: `${flyPos.x}%`, 
            top: `${flyPos.y}%`,
            transform: `rotate(${flyRotation}deg)`,
            transition: 'transform 0.1s ease-out'
          }}
          onPointerDown={handleCatch}
        >
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-800 rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(0,0,0,0.5)] border-2 border-slate-600 group-hover:scale-110 group-hover:border-primary transition-all">
            <Bug className="w-6 h-6 sm:w-8 sm:h-8 text-slate-300 group-hover:text-primary transition-colors" />
          </div>
        </div>

        {/* Combo Popup */}
        <AnimatePresence>
          {comboPopup && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 0 }}
              animate={{ opacity: 1, scale: 1.2, y: -20 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute font-black text-2xl text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)] z-20 pointer-events-none"
              style={{ left: `${comboPopup.x}%`, top: `${comboPopup.y}%`, transform: 'translate(-50%, -50%)' }}
            >
              {comboPopup.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Popups (Miss & Score) */}
        <AnimatePresence>
          {popups.map(popup => (
            <motion.div
              key={popup.id}
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: -30, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: popup.type === 'score' ? 0.8 : 0.3 }}
              className={`absolute px-3 py-1 rounded-lg font-bold z-20 pointer-events-none whitespace-nowrap ${
                popup.type === 'score' 
                  ? 'text-2xl text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]' 
                  : 'bg-slate-800/90 text-white text-sm border border-slate-600 shadow-xl'
              }`}
              style={{ left: `${popup.x}%`, top: `${popup.y}%`, transform: 'translate(-50%, -50%)' }}
            >
              {popup.text}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Particles */}
        {particles.map(p => (
          <div
            key={p.id}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: `calc(${p.x}% - 4px)`,
              top: `calc(${p.y}% - 4px)`,
              width: '8px',
              height: '8px',
              backgroundColor: p.color,
              opacity: p.life,
              transform: `scale(${p.life})`,
              boxShadow: `0 0 10px ${p.color}`
            }}
          />
        ))}
      </div>

      {/* Pause Modal */}
      <AnimatePresence>
        {isPaused && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-card p-8 rounded-3xl shadow-2xl max-w-sm w-full border border-white/10 text-center"
            >
              <h3 className="text-2xl font-bold mb-4">Leave Game?</h3>
              <p className="text-slate-400 mb-8">Are you sure you want to leave this game? Your progress for this level will be lost.</p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsPaused(false)}
                  className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold transition-colors"
                >
                  No, Resume
                </button>
                <button 
                  onClick={() => setCurrentView('home')}
                  className="flex-1 py-3 rounded-xl btn-animated font-bold text-white transition-colors shadow-lg shadow-primary/20"
                >
                  Yes, Leave
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
