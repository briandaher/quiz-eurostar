// @ts-nocheck
import React, { useState, useEffect } from 'react';

// --- CONFIGURATION ---
const QUESTIONS_TO_ASK = 10;
const SPLASH_DURATION = 3000;
const HINT_DELAY_MS = 5000; // 5 secondes avant d'afficher l'indice

// --- TRADUCTIONS ---
const UI_TEXTS = {
  fr: {
    question: "Question",
    wellDone: "Excellent !",
    oops: "Aïe...",
    correctAnswerIs: "La réponse était :",
    continue: "Continuer",
    replay: "Recommencer",
    loading: "Préparation...",
    hintLabel: "💡 Un doute ? Demandez à un agent Eurostar !",
    titles: { low: "Touriste Curieux", mid: "Voyageur Averti", high: "Conducteur d'Élite" },
    messages: {
      low: "Vous avez encore plein de choses à découvrir ! Présentez cet écran à un agent en porte A ou B !",
      mid: "Vous connaissez bien Eurostar. Présentez cet écran à un agent en porte A ou B !",
      high: "Wow ! Vous en savez autant que nous. Présentez cet écran à un agent en porte A ou B !"
    },
    giftSectionTitle: "🎁 Votre Récompense",
    giftDisclaimer: "*Présentez cet écran en Porte A ou B (stock limité).",
  },
  en: {
    question: "Question",
    wellDone: "Brilliant!",
    oops: "Oops...",
    correctAnswerIs: "The answer was:",
    continue: "Continue",
    replay: "Restart",
    loading: "Loading...",
    hintLabel: "💡 Not sure? Ask an Eurostar agent!",
    titles: { low: "Curious Tourist", mid: "Savvy Traveler", high: "Elite Driver" },
    messages: {
      low: "Still plenty to discover! Show this screen at Gate A or B!",
      mid: "You know Eurostar well. Show this screen at Gate A or B!",
      high: "Wow! You know as much as we do. Show this screen at Gate A or B!"
    },
    giftSectionTitle: "🎁 Your Reward",
    giftDisclaimer: "*Show this screen at Gate A or B (subject to availability).",
  },
  es: {
    question: "Pregunta",
    wellDone: "¡Excelente!",
    oops: "Vaya...",
    correctAnswerIs: "La respuesta era:",
    continue: "Continuar",
    replay: "Reiniciar",
    loading: "Cargando...",
    hintLabel: "💡 ¿Duda? ¡Pregunte a un agente!",
    titles: { low: "Turista Curioso", mid: "Viajero Experto", high: "Conductor de Élite" },
    messages: {
      low: "¡Aún queda mucho por descubrir! Muestre esta pantalla en la Puerta A o B.",
      mid: "Conoce bien Eurostar. Muestre esta pantalla en la Puerta A o B.",
      high: "¡Wow! Sabe tanto como nosotros. Muestre esta pantalla en la Puerta A o B."
    },
    giftSectionTitle: "🎁 Su Recompensa",
    giftDisclaimer: "*Muestre esta pantalla en la Puerta A o B (sujeto a disponibilidad).",
  },
  pt: {
    question: "Pergunta",
    wellDone: "Excelente!",
    oops: "Ups...",
    correctAnswerIs: "A resposta era:",
    continue: "Continuar",
    replay: "Reiniciar",
    loading: "A carregar...",
    hintLabel: "💡 Dúvidas? Pergunte a um agente!",
    titles: { low: "Turista Curioso", mid: "Viajante Experiente", high: "Maquinista de Elite" },
    messages: {
      low: "Ainda há muito para descobrir! Mostre este ecrã na Porta A ou B.",
      mid: "Conhece bem a Eurostar. Mostre este ecrã na Porta A ou B.",
      high: "Uau! Sabe tanto como nós. Mostre este ecrã na Porta A ou B."
    },
    giftSectionTitle: "🎁 A sua Recompensa",
    giftDisclaimer: "*Mostre este ecrã na Porta A ou B (sujeito a disponibilidade).",
  },
  ko: { // Notez bien "ko" pour correspondre au fichier questions_ko.json
    question: "질문",
    wellDone: "훌륭합니다!",
    oops: "이런...",
    correctAnswerIs: "정답은:",
    continue: "계속",
    replay: "다시 시작",
    loading: "로딩 중...",
    hintLabel: "💡 잘 모르시겠나요? 직원에게 물어보세요!",
    titles: { low: "호기심 많은 여행자", mid: "숙련된 여행자", high: "엘리트 기관사" },
    messages: {
      low: "아직 발견할 것이 많습니다! 게이트 A나 B에서 이 화면을 보여주세요.",
      mid: "유로스타를 잘 아시는군요. 게이트 A나 B에서 이 화면을 보여주세요.",
      high: "와우! 우리만큼 많이 아시는군요. 게이트 A나 B에서 이 화면을 보여주세요."
    },
    giftSectionTitle: "🎁 당신의 보상",
    giftDisclaimer: "*게이트 A나 B에서 이 화면을 보여주세요 (재고 소진 시까지).",
  }
};

const App = () => {
  // --- ÉTATS ---
  const [appState, setAppState] = useState('splash'); // splash, languages, loading, playing, feedback, result
  const [lang, setLang] = useState('fr');
  
  const [allQuestionsData, setAllQuestionsData] = useState([]); // Stocke le JSON brut
  const [gameQuestions, setGameQuestions] = useState([]);       // Les 10 questions de la partie
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const [score, setScore] = useState(0);
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState(false);
  const [currentTime, setCurrentTime] = useState("");

  // État pour l'indice retardé
  const [showHint, setShowHint] = useState(false);

  // Sélection des textes selon la langue (fallback sur anglais si bug)
  const t = UI_TEXTS[lang] || UI_TEXTS['en'];

  // --- EFFETS ---

  // 1. Splash Screen Timer
  useEffect(() => {
    if (appState === 'splash') {
      const timer = setTimeout(() => setAppState('languages'), SPLASH_DURATION);
      return () => clearTimeout(timer);
    }
  }, [appState]);

  // 2. Horloge pour l'écran de fin
  useEffect(() => {
    const clock = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1000);
    return () => clearInterval(clock);
  }, []);

  // 3. Timer pour l'indice (reset à chaque nouvelle question)
  useEffect(() => {
    if (appState === 'playing') {
      setShowHint(false); // On cache l'indice au début de la question
      const hintTimer = setTimeout(() => {
        setShowHint(true); // On l'affiche après le délai
      }, HINT_DELAY_MS);
      return () => clearTimeout(hintTimer);
    }
  }, [currentIndex, appState]);


  // --- LOGIQUE DU JEU ---

  const selectLanguage = (selectedLang) => {
    setLang(selectedLang);
    setAppState('loading');
    
    // Chargement du fichier JSON correspondant
    fetch(`/questions_${selectedLang}.json`)
      .then(res => {
        if (!res.ok) throw new Error("Fichier introuvable");
        return res.json();
      })
      .then(data => {
        setAllQuestionsData(data);
        prepareGame(data);
      })
      .catch((err) => {
        console.error(err);
        alert("Erreur de chargement des questions. Vérifiez que les fichiers JSON sont dans le dossier public.");
        setAppState('languages');
      });
  };

  const prepareGame = (data) => {
    // Algorithme de mélange (Fisher-Yates)
    let pool = [...data];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    
    // On prend les X premières questions
    setGameQuestions(pool.slice(0, Math.min(pool.length, QUESTIONS_TO_ASK)));
    
    // Reset des compteurs
    setCurrentIndex(0);
    setScore(0);
    setAppState('playing');
  };

  const handleAnswer = (idx) => {
    const isCorrect = idx === gameQuestions[currentIndex].correctIndex;
    setLastAnswerCorrect(isCorrect);
    
    if (isCorrect) {
      setScore(s => s + 1);
    }
    
    setAppState('feedback');
  };

  const nextQ = () => {
    // Si on est à la dernière question, on va aux résultats
    if (currentIndex + 1 >= gameQuestions.length) {
      setAppState('result');
    } else {
      // Sinon question suivante
      setCurrentIndex(c => c + 1);
      setAppState('playing');
    }
  };

  // Déterminer le message de fin selon le score
  const getScoreData = () => {
    if (score <= 4) return { title: t.titles.low, msg: t.messages.low, color: "text-slate-600" };
    if (score <= 8) return { title: t.titles.mid, msg: t.messages.mid, color: "text-eurostar-blue" };
    return { title: t.titles.high, msg: t.messages.high, color: "text-eurostar-gold" };
  };

  // --- RENDU (VIEWS) ---

  // 1. Écran d'accueil (Splash) - CORRIGÉ AVEC L'IMAGE
  if (appState === 'splash') return (
    <div onClick={() => setAppState('languages')} className="min-h-screen flex flex-col items-center justify-center p-6 text-white relative overflow-hidden cursor-pointer bg-eurostar-blue">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-eurostar-gold rounded-full opacity-20 blur-[100px] animate-pulse-slow"></div>
        <div className="glass p-12 rounded-3xl text-center shadow-2xl animate-float border-t border-white/30">
             {/* LOGO IMAGE RESTAURÉ ICI */}
             <img 
               src="/logo.png" 
               alt="Logo Eurostar" 
               className="w-56 mx-auto mb-8 object-contain drop-shadow-lg brightness-0 invert" 
             />
             <div className="text-xl font-light tracking-[0.5em] text-eurostar-gold border-t border-eurostar-gold/30 pt-6 mt-2">QUIZ EXPERIENCE</div>
             <p className="mt-8 text-[10px] opacity-50 uppercase tracking-widest animate-pulse">Chargement...</p>
        </div>
    </div>
  );

  // 2. Écran de choix de langue
  if (appState === 'languages') return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 animate-slide-up bg-eurostar-blue">
      <div className="glass p-8 rounded-3xl w-full max-w-md shadow-2xl">
        <h2 className="text-3xl font-bold text-center mb-1 drop-shadow-md text-white">Bienvenue</h2>
        <p className="text-center text-blue-200 text-xs uppercase tracking-widest mb-8">Select your language</p>
        <div className="grid grid-cols-2 gap-4">
            <LangButton flag="🇫🇷" label="Français" onClick={() => selectLanguage('fr')} />
            <LangButton flag="🇬🇧" label="English" onClick={() => selectLanguage('en')} />
            <LangButton flag="🇪🇸" label="Español" onClick={() => selectLanguage('es')} />
            <LangButton flag="🇵🇹" label="Português" onClick={() => selectLanguage('pt')} />
            <LangButton flag="🇰🇷" label="한국어" onClick={() => selectLanguage('ko')} fullWidth />
        </div>
      </div>
    </div>
  );

  // 3. Écran de chargement
  if (appState === 'loading') return <div className="min-h-screen flex items-center justify-center font-bold text-xl text-white animate-pulse bg-eurostar-blue">{t.loading}</div>;

  // 4. Écran de jeu (Question)
  if (appState === 'playing') {
    const q = gameQuestions[currentIndex];
    const progress = ((currentIndex) / gameQuestions.length) * 100;
    
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-eurostar-blue">
        <div className="glass-card w-full max-w-lg rounded-3xl overflow-hidden animate-slide-up shadow-2xl bg-white">
          
          {/* Header avec Barre de progression */}
          <div className="bg-gradient-to-r from-eurostar-blue to-eurostar-dark p-6 text-white relative">
            <div className="flex justify-between items-end mb-3">
               <span className="text-xs font-bold uppercase opacity-70 tracking-widest">{t.question}</span>
               <span className="text-3xl font-black text-eurostar-gold leading-none">{currentIndex + 1}<span className="text-sm font-normal text-white/50">/{gameQuestions.length}</span></span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-eurostar-gold shadow-[0_0_10px_rgba(255,215,0,0.6)] transition-all duration-700 ease-out" style={{ width: `${progress}%` }}></div>
            </div>
          </div>

          <div className="p-8 bg-white">
            {/* LIGNE EN-TÊTE : Catégorie à gauche, ID unique à droite */}
            <div className="flex justify-between items-start mb-6">
                <span className="inline-block px-3 py-1 bg-blue-50 text-eurostar-blue text-[10px] font-bold uppercase rounded-full tracking-wider border border-blue-100">
                  {q.category}
                </span>
                
                {/* C'est ici que l'agent regarde : Le Numéro Unique */}
                <span className="text-[10px] font-mono text-slate-400 border border-slate-200 px-2 py-1 rounded bg-slate-50">
                  Ref: #{q.id}
                </span>
            </div>

            <h2 className="text-xl font-bold text-slate-800 mb-6 leading-snug">{q.question}</h2>
            
            {/* L'INDICE (Apparaît après le délai) */}
            {showHint && (
              <div className="mb-6 p-3 bg-yellow-50 border border-yellow-200 rounded-xl flex items-center gap-3 animate-slide-up shadow-sm">
                 <span className="text-2xl animate-bounce">💡</span>
                 <div>
                    <p className="text-[10px] text-yellow-600 font-bold uppercase tracking-wider mb-0.5">Indice / Hint</p>
                    <p className="text-xs text-yellow-800 font-medium italic">{t.hintLabel}</p>
                 </div>
              </div>
            )}

            <div className="space-y-3">
              {q.options.map((opt, i) => (
                <button 
                  key={i} 
                  onClick={() => handleAnswer(i)} 
                  className="w-full text-left p-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-eurostar-blue hover:shadow-lg hover:-translate-y-0.5 transition-all font-medium text-slate-600 active:scale-95 group"
                >
                  <span className="inline-block w-6 h-6 rounded-full bg-slate-200 text-slate-500 text-xs text-center leading-6 mr-3 group-hover:bg-eurostar-blue group-hover:text-white transition-colors">{String.fromCharCode(65+i)}</span>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 5. Écran de Feedback (Réponse correcte/incorrecte)
  if (appState === 'feedback') {
    const q = gameQuestions[currentIndex];
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-eurostar-blue">
        <div className={`glass p-8 rounded-3xl w-full max-w-md shadow-2xl animate-slide-up ${lastAnswerCorrect ? 'border-green-400/50' : 'border-red-400/50'}`}>
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl shadow-lg ${lastAnswerCorrect ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                {lastAnswerCorrect ? '✓' : '✕'}
            </div>
            <h2 className="text-3xl font-bold mb-2 text-white">{lastAnswerCorrect ? t.wellDone : t.oops}</h2>
            
            {!lastAnswerCorrect && (
                <div className="mb-6 p-4 bg-red-500/20 rounded-xl border border-red-500/30 text-left">
                    <p className="text-[10px] uppercase tracking-widest opacity-80 mb-1 text-white">{t.correctAnswerIs}</p>
                    <p className="font-bold text-lg text-white">{q.options[q.correctIndex]}</p>
                </div>
            )}
            
            <div className="bg-white/10 p-5 rounded-xl border border-white/10 mb-8 text-sm leading-relaxed text-blue-50 text-left">
                {q.feedback}
            </div>
            
            <button onClick={nextQ} className="w-full py-4 bg-white text-eurostar-blue rounded-full font-bold shadow-lg hover:scale-105 active:scale-95 transition-transform">
                {t.continue}
            </button>
        </div>
      </div>
    );
  }

  // 6. Écran de Résultat
  if (appState === 'result') {
    const resultData = getScoreData();
    
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-eurostar-blue">
        <div className="glass-card w-full max-w-md rounded-3xl overflow-hidden shadow-2xl animate-slide-up bg-white">
            <div className="bg-slate-50 p-8 text-center border-b border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-eurostar-blue via-eurostar-gold to-eurostar-blue"></div>
                <h2 className={`font-black uppercase tracking-widest text-sm mb-2 ${resultData.color}`}>{resultData.title}</h2>
                <div className="text-7xl font-black text-eurostar-blue mb-1 tracking-tighter">
                    {score}<span className="text-3xl text-slate-300 font-normal">/{gameQuestions.length}</span>
                </div>
                <p className="text-slate-500 text-sm px-4 italic">"{resultData.msg}"</p>
            </div>
            <div className="p-8 text-center bg-white relative">
                <div className="text-6xl mb-4 animate-bounce drop-shadow-md">🎁</div>
                <h3 className="text-xl font-bold text-eurostar-blue mb-2">{t.giftSectionTitle}</h3>
                
                <div className="flex items-center justify-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-xl font-mono text-sm mb-4 shadow-lg border border-slate-700 mx-auto w-fit">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_red]"></span>
                    {currentTime}
                </div>
                
                <div className="text-[10px] text-slate-400 italic mb-6">{t.giftDisclaimer}</div>
                
                <button onClick={() => setAppState('splash')} className="w-full py-3 border-2 border-slate-100 text-slate-500 font-bold rounded-xl hover:border-eurostar-blue hover:text-eurostar-blue transition-colors">
                    {t.replay}
                </button>
            </div>
        </div>
        <div className="mt-8 opacity-50 text-[10px] tracking-widest uppercase text-white">Eurostar Quiz Experience v1.0</div>
      </div>
    );
  }
  return null;
};

// Composant Bouton Langue
const LangButton = ({ flag, label, onClick, fullWidth }) => (
  <button onClick={onClick} className={`${fullWidth ? 'col-span-2' : ''} glass hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg p-4 rounded-2xl flex flex-col items-center justify-center group border border-white/20 text-white`}>
    <span className="text-4xl mb-2 group-hover:scale-110 transition-transform drop-shadow-md">{flag}</span>
    <span className="text-xs font-bold tracking-wider">{label}</span>
  </button>
);

export default App;
