"use client";
import React, { useState, useRef, useEffect } from "react";
import confetti from "canvas-confetti";

type Step = "card" | "gift" | "letter" | "cake";

// Balloon colors
const BALLOON_COLORS = [
  "#ff6b9d", // pink
  "#c084fc", // purple
  "#60a5fa", // blue
  "#4ade80", // green
  "#facc15", // yellow
  "#fb923c", // orange
  "#f87171", // red
];

// Set the birthday age here! 🎂
const BIRTHDAY_AGE = 23;

// Set the birthday person's name here! 🎉
const BIRTHDAY_NAME = "Hishgee";


export default function BirthdayCard() {
  const [step, setStep] = useState<Step>("card");
  const [open, setOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const birthdayAudioRef = useRef<HTMLAudioElement>(null);
  
  // Blow detection state
  const [isListening, setIsListening] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const fullText =
    "Үргэлж намайг ойлгож, намайг гэж сэтгэл гаргаж хажууд байдагт баярлалаа. Уурлуулж гомдоож байсанд уучлаарай. Төрсөн өдрийн мэнд хүргье 💖";

  const [displayText, setDisplayText] = useState("");
  const [typingDone, setTypingDone] = useState(false);

  useEffect(() => {
    if (step !== "letter") return;

    setDisplayText("");
    setTypingDone(false);
    
    const chars = fullText.split("");
    let index = 0;

    const interval = setInterval(() => {
      if (index < chars.length) {
        const char = chars[index];
        setDisplayText((prev) => prev + char);
        index++;
      } else {
        clearInterval(interval);
        setTypingDone(true);
      }
    }, 40);

    return () => clearInterval(interval);
  }, [step]);

  const [blown, setBlown] = useState(false);


  const fireCardConfetti = () => {
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
      colors: ["#ec4899", "#f472b6", "#fde2e4", "#c084fc", "#facc15"],
    });
  };

  
  // 🎆 FIREWORKS! Multiple bursts for celebration
  const fireWishConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const colors = ["#ec4899", "#f472b6", "#c084fc", "#facc15", "#4ade80", "#60a5fa", "#f87171"];

    // Initial big burst
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: colors,
    });

    // Fireworks loop
    const frame = () => {
      confetti({
        particleCount: 7,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.6 },
        colors: colors,
      });
      confetti({
        particleCount: 7,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.6 },
        colors: colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();

    // Random firework bursts
    setTimeout(() => {
      confetti({ particleCount: 50, spread: 100, origin: { x: 0.2, y: 0.4 }, colors });
    }, 300);
    setTimeout(() => {
      confetti({ particleCount: 50, spread: 100, origin: { x: 0.8, y: 0.3 }, colors });
    }, 600);
    setTimeout(() => {
      confetti({ particleCount: 50, spread: 100, origin: { x: 0.5, y: 0.2 }, colors });
    }, 900);
    setTimeout(() => {
      confetti({ particleCount: 80, spread: 120, origin: { x: 0.3, y: 0.5 }, colors });
    }, 1200);
    setTimeout(() => {
      confetti({ particleCount: 80, spread: 120, origin: { x: 0.7, y: 0.4 }, colors });
    }, 1500);
    // Grand finale
    setTimeout(() => {
      confetti({ particleCount: 150, spread: 180, origin: { y: 0.6 }, colors });
    }, 2000);
  };

  
  const goToCake = () => {
    setStep("cake");
    if (birthdayAudioRef.current) {
      birthdayAudioRef.current.currentTime = 0;
      birthdayAudioRef.current.play().catch((err) => {
        console.error("Audio play failed:", err);
      });
    }
  };

  const resetAll = () => {
    setStep("card");
    setOpen(false);
    setBlown(false);
    setDisplayText("");
    setTypingDone(false);
    stopListening();
    // Stop the birthday audio
    if (birthdayAudioRef.current) {
      birthdayAudioRef.current.pause();
      birthdayAudioRef.current.currentTime = 0;
    }
  };

  const handleFlip = () => {
    const wasOpen = open;
    setOpen((prev) => !prev);
    if (!wasOpen) {
      fireCardConfetti();
    }
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  };

  const handleBlowCandles = () => {
    if (!blown) {
      setBlown(true);
      fireWishConfetti();
      stopListening();
    }
  };

  // Start listening for blow
  const startListening = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
      
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      
      setIsListening(true);
      
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      
      const checkBlow = () => {
        if (!analyserRef.current) return;
        
        analyserRef.current.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        
        // If sound level is high enough, consider it a blow
        if (average > 40) {
          handleBlowCandles();
          return;
        }
        
        requestAnimationFrame(checkBlow);
      };
      
      checkBlow();
    } catch (err) {
      console.error("Microphone access denied:", err);
    }
  };

  // Stop listening
  const stopListening = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setIsListening(false);
  };

  return (
    <div
      className={`relative min-h-screen flex items-center justify-center overflow-hidden transition-colors duration-700 ${
        step === "cake" ? "bg-black" : "bg-pink-50"
      }`}
    >
      {/* Floating Balloons - only show on non-cake steps */}
      {step !== "cake" && (
        <div className="balloons-container">
          {BALLOON_COLORS.map((color, i) => (
            <div
              key={i}
              className="balloon"
              style={{
                "--balloon-color": color,
                "--delay": `${i * 1.5}s`,
                "--duration": `${12 + i * 2}s`,
                "--left": `${10 + i * 12}%`,
                "--size": `${35 + (i % 3) * 10}px`,
              } as React.CSSProperties}
            >
              <div className="balloon-body" />
              <div className="balloon-string" />
            </div>
          ))}
        </div>
      )}
      
      {/* Audio elements */}
      <audio ref={audioRef} src="/birthday.mp3" preload="auto" />
      <audio ref={birthdayAudioRef} src="/happy-birthday.mp3" preload="auto" />

      {step === "card" && (
        <div
          className={`relative z-10 w-72 sm:w-80 h-[380px] sm:h-[440px] cursor-pointer perspective ${
            open ? "[&_.front]:-rotate-y-180 [&_.inside]:rotate-y-0" : ""
          }`}
          onClick={handleFlip}
        >
          <div className="front absolute w-full h-full rounded-2xl text-white flex items-center justify-center text-xl sm:text-2xl font-bold shadow-xl transition-transform duration-700 backface-hidden bg-gradient-to-br from-pink-500 to-pink-300">
            🎂 Open Me 🎉
          </div>

          <div className="inside absolute w-full h-full rounded-2xl bg-white p-6 text-center shadow-xl transition-transform duration-700 backface-hidden rotate-y-180 flex flex-col justify-center">
            <h2 className="text-2xl font-bold text-pink-500 mb-2">
              Happy Birthday! 🎈
            </h2>
            <p className="text-3xl font-bold text-pink-400">{BIRTHDAY_NAME}!</p>
          
            <button
              onClick={(e) => {
                e.stopPropagation();
                setStep("gift");
              }}
              className="mt-6 bg-pink-500 text-white px-5 py-2 rounded-full"
            >
              Next →
            </button>
          </div>
        </div>
      )}

     
      {step === "gift" && (
        <div className="z-10 text-center">
          <div
            onClick={() => setStep("letter")}
            className="mx-auto w-40 h-40 bg-pink-400 rounded-2xl flex items-center justify-center text-6xl cursor-pointer shadow-xl hover:scale-105 transition"
          >
            🎁
          </div>
          <p className="mt-6 text-xl text-pink-600">Click the gift 🎀</p>
        </div>
      )}

      
      {step === "letter" && (
        <div className="z-10 w-80 bg-white rounded-2xl shadow-2xl p-6 animate-[slideUp_0.6s_ease-out] text-center">
          <h3 className="text-2xl font-bold text-pink-500 mb-3">
            A Letter for You 💌
          </h3>

          <p className="text-gray-700 text-lg min-h-[120px]">
            {displayText}
            {!typingDone && <span className="animate-pulse">|</span>}
          </p>

          {typingDone && (
            <button
              onClick={goToCake}
              className="mt-6 bg-pink-500 text-white px-5 py-2 rounded-full"
            >
              Make a Wish 🎂
            </button>
          )}
        </div>
      )}

      {step === "cake" && (
        <div className="z-10 flex flex-col items-center">
       
          {/* Candles */}
          <div className="flex gap-6 mb-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="relative">
                {!blown && <div className="flame" />}
                <div className="w-2 h-10 bg-white rounded-sm mx-auto" />
              </div>
            ))}
          </div>

          {/* Cake with Age */}
          <div className="cake">
            <div className={`age-display ${blown ? 'age-updated' : ''}`}>
              {blown ? BIRTHDAY_AGE + 1 : BIRTHDAY_AGE}
            </div>
            <div className="icing" />
            <div className="layer top" />
            <div className="layer bottom" />
          </div>

          <p className="mt-6 text-gray-300 text-sm">
            {blown ? `✨ Happy ${BIRTHDAY_AGE + 1}th Birthday, ${BIRTHDAY_NAME}!` : isListening ? "🎤 Blow now!" : "Blow into your mic to make a wish! 💨"}
          </p>

          {/* Blow Detection Button */}
          {!blown && !isListening && (
            <button
              onClick={startListening}
              className="mt-4 px-5 py-2 rounded-full bg-pink-500 text-white hover:bg-pink-600 transition flex items-center gap-2 animate-pulse"
            >
              🎤 Blow to Make a Wish
            </button>
          )}
          
          {isListening && !blown && (
            <p className="mt-2 text-pink-400 animate-pulse text-sm">Listening... blow into your mic! 💨</p>
          )}

          <button
            onClick={resetAll}
            className="mt-8 px-6 py-2 rounded-full border border-gray-500 text-gray-300 hover:bg-white hover:text-black transition"
          >
            ↩ Back to Card
          </button>
        </div>
      )}

      <style>{`
        .perspective { perspective: 1200px; }
        .backface-hidden { backface-visibility: hidden; }

        .cake {
          position: relative;
          width: 220px;
          margin-top: 8px;
        }

        .age-display {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 2.5rem;
          font-weight: bold;
          color: white;
          text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
          z-index: 10;
          transition: all 0.3s ease;
        }

        .age-updated {
          animation: agePopUp 0.6s ease-out;
          color: #fde047;
          text-shadow: 0 0 20px rgba(253, 224, 71, 0.8), 2px 2px 4px rgba(0,0,0,0.3);
        }

        @keyframes agePopUp {
          0% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.5); }
          100% { transform: translate(-50%, -50%) scale(1); }
        }

        .layer {
          width: 100%;
          height: 50px;
          border-radius: 0 0 20px 20px;
        }

        .layer.top {
          background: #f472b6;
          border-radius: 20px 20px 10px 10px;
        }

        .layer.bottom {
          background: #ec4899;
          margin-top: -6px;
        }

        .icing {
          position: absolute;
          top: 45px;
          left: 0;
          width: 100%;
          height: 20px;
          background: #fde2e4;
          border-radius: 0 0 20px 20px;
          box-shadow: inset 0 -4px rgba(0,0,0,0.1);
        }

        /* ===== FLAME ===== */
        .flame {
          position: absolute;
          top: -16px;
          left: 50%;
          transform: translateX(-50%);
          width: 12px;
          height: 16px;
          background: radial-gradient(circle, #ffe066 0%, #ff7a18 70%);
          border-radius: 50%;
          animation: flicker 0.15s infinite alternate;
          box-shadow: 0 0 20px rgba(255, 200, 50, 0.9);
        }

        @keyframes flicker {
          from { transform: translateX(-50%) scale(1); }
          to { transform: translateX(-50%) scale(1.15); }
        }

        @keyframes slideUp {
          from { transform: translateY(40px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }

        /* ===== FLOATING BALLOONS ===== */
        .balloons-container {
          position: absolute;
          inset: 0;
          overflow: hidden;
          pointer-events: none;
        }

        .balloon {
          position: absolute;
          bottom: -150px;
          left: var(--left);
          animation: floatUp var(--duration) ease-in-out infinite;
          animation-delay: var(--delay);
        }

        .balloon-body {
          width: var(--size);
          height: calc(var(--size) * 1.2);
          background: radial-gradient(circle at 30% 30%, 
            color-mix(in srgb, var(--balloon-color) 100%, white 30%), 
            var(--balloon-color));
          border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
          position: relative;
          box-shadow: 
            inset -5px -5px 15px rgba(0,0,0,0.1),
            inset 5px 5px 15px rgba(255,255,255,0.4);
        }

        .balloon-body::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 10px;
          height: 10px;
          background: var(--balloon-color);
          clip-path: polygon(50% 100%, 0 0, 100% 0);
        }

        .balloon-string {
          position: absolute;
          top: calc(var(--size) * 1.2);
          left: 50%;
          width: 1px;
          height: 60px;
          background: linear-gradient(to bottom, #999, transparent);
          transform: translateX(-50%);
        }

        @keyframes floatUp {
          0% {
            transform: translateY(0) rotate(-5deg);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          90% {
            opacity: 1;
          }
          100% {
            transform: translateY(-120vh) rotate(5deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
