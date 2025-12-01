import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Gamepad2, Zap, Target, MousePointer2, AlertTriangle, CheckCircle2, Fingerprint, Settings2 } from 'lucide-react';

const ControllerTester = () => {
  const [gamepadIndex, setGamepadIndex] = useState(null);
  const [gamepadState, setGamepadState] = useState(null);
  const [vibrationSupported, setVibrationSupported] = useState(false);
  // 'ps5' or 'ps4'
  const [controllerType, setControllerType] = useState('ps5');
  const reqRef = useRef(null);

  // --- Detection Helper ---
  const detectControllerType = (id) => {
    const lowerId = id.toLowerCase();
    if (lowerId.includes('dualsense') || lowerId.includes('ps5')) return 'ps5';
    // 054c is Sony's Vendor ID. 09cc is often DualShock 4.
    if (lowerId.includes('dualshock') || lowerId.includes('ps4') || lowerId.includes('054c')) return 'ps4';
    return 'ps5'; // Default to PS5 if unknown
  };

  // --- Gamepad Logic ---
  const handleGamepadConnected = (e) => {
    console.log("Connected:", e.gamepad.id);
    setGamepadIndex(e.gamepad.index);
    setControllerType(detectControllerType(e.gamepad.id));
    if (e.gamepad.vibrationActuator) setVibrationSupported(true);
  };

  const handleGamepadDisconnected = (e) => {
    if (gamepadIndex === e.gamepad.index) {
      setGamepadIndex(null);
      setGamepadState(null);
    }
  };

  const updateGamepadStatus = useCallback(() => {
    if (gamepadIndex === null) return;
    const gamepad = navigator.getGamepads()[gamepadIndex];
    if (gamepad) {
      setGamepadState({
        buttons: gamepad.buttons.map(b => ({ pressed: b.pressed, value: b.value })),
        axes: [...gamepad.axes],
        id: gamepad.id,
        timestamp: gamepad.timestamp
      });
    }
    reqRef.current = requestAnimationFrame(updateGamepadStatus);
  }, [gamepadIndex]);

  useEffect(() => {
    window.addEventListener("gamepadconnected", handleGamepadConnected);
    window.addEventListener("gamepaddisconnected", handleGamepadDisconnected);
    const gamepads = navigator.getGamepads();
    if (gamepads[0]) handleGamepadConnected({ gamepad: gamepads[0] });
    return () => {
      window.removeEventListener("gamepadconnected", handleGamepadConnected);
      window.removeEventListener("gamepaddisconnected", handleGamepadDisconnected);
      cancelAnimationFrame(reqRef.current);
    };
  }, []);

  useEffect(() => {
    if (gamepadIndex !== null) {
      reqRef.current = requestAnimationFrame(updateGamepadStatus);
    } else {
      cancelAnimationFrame(reqRef.current);
    }
  }, [gamepadIndex, updateGamepadStatus]);

  const testVibration = () => {
    const gamepad = navigator.getGamepads()[gamepadIndex];
    if (gamepad && gamepad.vibrationActuator) {
      gamepad.vibrationActuator.playEffect("dual-rumble", {
        startDelay: 0,
        duration: 1000,
        weakMagnitude: 1.0,
        strongMagnitude: 1.0,
      });
    }
  };

  const getBtn = (index) => gamepadState?.buttons[index] || { pressed: false, value: 0 };
  const isDrifting = (x, y) => (Math.abs(x) > 0.02 || Math.abs(y) > 0.02);

  // --- Visuals ---

  const renderPS5Body = () => (
    <>
      {/* PS5 Body Shape */}
      <defs>
        <linearGradient id="ps5Body" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f3f4f6" />
            <stop offset="100%" stopColor="#d1d5db" />
        </linearGradient>
      </defs>
      <path d="M 230 150 C 150 150, 80 220, 80 320 C 80 450, 140 550, 190 550 C 230 550, 250 500, 260 450 L 280 400 C 350 420, 450 420, 520 400 L 540 450 C 550 500, 570 550, 610 550 C 660 550, 720 450, 720 320 C 720 220, 650 150, 570 150 H 230 Z" 
            fill="url(#ps5Body)" stroke="#9ca3af" strokeWidth="1" />
      <path d="M 260 450 C 250 500, 230 550, 190 550 L 190 550 C 180 550, 160 520, 160 520 C 200 350, 250 250, 280 150 L 520 150 C 550 250, 600 350, 640 520 C 640 520, 620 550, 610 550 C 570 550, 550 500, 540 450 L 520 400 C 450 420, 350 420, 280 400 Z"
            fill="#1f2937" />
    </>
  );

  const renderPS4Body = () => (
    <>
      {/* PS4 Body Shape (Classic Dog Bone) */}
      <defs>
        <linearGradient id="ps4Body" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#374151" />
            <stop offset="100%" stopColor="#1f2937" />
        </linearGradient>
      </defs>
      {/* Main Shell */}
      <path d="M 220 180 C 120 180, 80 250, 80 350 C 80 500, 150 550, 180 550 C 220 550, 240 500, 250 480 L 280 420 C 350 440, 450 440, 520 420 L 550 480 C 560 500, 580 550, 620 550 C 650 550, 720 500, 720 350 C 720 250, 680 180, 580 180 H 220 Z" 
            fill="url(#ps4Body)" stroke="#111827" strokeWidth="2" />
    </>
  );

  return (
    <div className="min-h-screen bg-base-300 p-4 md:p-8 font-sans selection:bg-primary selection:text-primary-content">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Navbar */}
        <div className="navbar bg-base-100 rounded-box shadow-xl border border-white/5">
          <div className="flex-1">
            <a className="btn btn-ghost text-xl bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent font-bold tracking-tight">
              Controller Diagnostics
            </a>
          </div>
          <div className="flex-none gap-2">
            {gamepadIndex !== null && (
                <div className="join">
                    <button 
                        className={`join-item btn btn-xs ${controllerType === 'ps5' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setControllerType('ps5')}
                    >PS5</button>
                    <button 
                        className={`join-item btn btn-xs ${controllerType === 'ps4' ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => setControllerType('ps4')}
                    >PS4</button>
                </div>
            )}
            {gamepadIndex !== null ? (
              <div className="badge badge-success gap-2 p-3 font-bold text-white shadow-lg shadow-green-900/20">
                <CheckCircle2 className="w-4 h-4" /> Connected
              </div>
            ) : (
              <div className="badge badge-warning gap-2 p-3 animate-pulse text-warning-content">
                <AlertTriangle className="w-4 h-4" /> Connect Controller
              </div>
            )}
          </div>
        </div>

        {gamepadIndex !== null && gamepadState ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT COLUMN: VISUALIZER */}
            <div className="lg:col-span-8">
              <div className="card bg-base-100 shadow-xl h-full border border-white/5 relative overflow-hidden">
                <div className="absolute inset-0 opacity-5 pointer-events-none" 
                     style={{backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '20px 20px'}}>
                </div>

                <div className="card-body items-center justify-center p-0 md:p-8">
                  <div className="w-full max-w-[700px] relative transition-transform duration-200 ease-out"
                       style={{ transform: `perspective(1000px) rotateX(${-gamepadState.axes[3] * 5}deg) rotateY(${gamepadState.axes[2] * 5}deg)` }}>
                    
                    <svg viewBox="0 0 800 600" className="w-full h-auto drop-shadow-2xl">
                        <defs>
                            <filter id="ledGlow" x="-50%" y="-50%" width="200%" height="200%">
                                <feGaussianBlur stdDeviation="4" result="blur" />
                                <feComposite in="SourceGraphic" in2="blur" operator="over" />
                            </filter>
                        </defs>

                        {/* --- TRIGGERS (Back Layer) --- */}
                        <path d="M180 120 Q180 80 220 90 L270 100 L260 140 Z" 
                              fill={getBtn(6).pressed ? "#60a5fa" : "#374151"} className="transition-all duration-100" />
                        <path d="M620 120 Q620 80 580 90 L530 100 L540 140 Z" 
                              fill={getBtn(7).pressed ? "#60a5fa" : "#374151"} className="transition-all duration-100" />

                        {/* --- BODY RENDERER --- */}
                        {controllerType === 'ps5' ? renderPS5Body() : renderPS4Body()}

                        {/* --- TOUCHPAD --- */}
                        {/* The PS4 Touchpad is slightly smaller/differently shaped, but this generic path works for both visualizers well enough */}
                        <path d="M 285 95 L 515 95 L 500 240 L 300 240 Z" 
                              fill="none" 
                              stroke={gamepadIndex !== null ? (controllerType === 'ps5' ? "#60a5fa" : "#3b82f6") : "transparent"} 
                              strokeWidth={controllerType === 'ps5' ? 4 : 2} 
                              filter="url(#ledGlow)"
                              opacity="0.6" />
                        
                        <path d="M 290 100 L 510 100 L 495 235 L 305 235 Z" 
                              fill={getBtn(17).pressed ? "#e0f2fe" : (controllerType === 'ps5' ? "#f3f4f6" : "#111827")} 
                              stroke="#374151"
                              className="transition-colors duration-100" />

                        {/* --- D-PAD --- */}
                        <g transform="translate(180, 220)">
                           <path d="M-15 -45 L15 -45 L15 -15 L45 -15 L45 15 L15 15 L15 45 L-15 45 L-15 15 L-45 15 L-45 -15 L-15 -15 Z" 
                                 fill="#1f2937" stroke="#374151" strokeWidth="1"/>
                           <path d="M-15 -45 L15 -45 L15 -15 L-15 -15 Z" fill={getBtn(12).pressed ? "#60a5fa" : "transparent"} />
                           <path d="M15 -15 L45 -15 L45 15 L15 15 Z" fill={getBtn(15).pressed ? "#60a5fa" : "transparent"} />
                           <path d="M-15 15 L15 15 L15 45 L-15 45 Z" fill={getBtn(13).pressed ? "#60a5fa" : "transparent"} />
                           <path d="M-45 -15 L-15 -15 L-15 15 L-45 15 Z" fill={getBtn(14).pressed ? "#60a5fa" : "transparent"} />
                           <circle cx="0" cy="0" r="12" fill="#111827" />
                        </g>

                        {/* --- FACE BUTTONS --- */}
                        <g transform="translate(620, 220)">
                           <circle cx="0" cy="0" r="50" fill="#1f2937" opacity="0.5" />
                           {/* Triangle */}
                           <circle cx="0" cy="-35" r="13" fill={getBtn(3).pressed ? "#22c55e" : (controllerType === 'ps5' ? "#e5e7eb" : "#374151")} />
                           <path d="M0 -42 L6 -32 H-6 Z" fill={getBtn(3).pressed ? "#fff" : "#22c55e"} transform="scale(0.8) translate(0,-43)" />
                           {/* Circle */}
                           <circle cx="35" cy="0" r="13" fill={getBtn(1).pressed ? "#ef4444" : (controllerType === 'ps5' ? "#e5e7eb" : "#374151")} />
                           <circle cx="35" cy="0" r="6" stroke={getBtn(1).pressed ? "#fff" : "#ef4444"} strokeWidth="2" fill="none" />
                           {/* Cross */}
                           <circle cx="0" cy="35" r="13" fill={getBtn(0).pressed ? "#3b82f6" : (controllerType === 'ps5' ? "#e5e7eb" : "#374151")} />
                           <path d="M-4 31 L4 39 M4 31 L-4 39" stroke={getBtn(0).pressed ? "#fff" : "#3b82f6"} strokeWidth="2.5" transform="translate(0, 0)" />
                           {/* Square */}
                           <circle cx="-35" cy="0" r="13" fill={getBtn(2).pressed ? "#ec4899" : (controllerType === 'ps5' ? "#e5e7eb" : "#374151")} />
                           <rect x="-39" y="-4" width="8" height="8" stroke={getBtn(2).pressed ? "#fff" : "#ec4899"} strokeWidth="2" fill="none" />
                        </g>

                        {/* --- ANALOG STICKS --- */}
                        <g transform={`translate(${280 + (gamepadState.axes[0] * 25)}, ${350 + (gamepadState.axes[1] * 25)})`}>
                            <circle cx="0" cy="0" r="30" fill="#111827" stroke="#374151" strokeWidth="2" />
                            <circle cx="0" cy="0" r="25" fill="#1f2937" />
                            <circle cx="0" cy="0" r="20" fill="none" stroke="#374151" strokeWidth="1" strokeDasharray="2 2" />
                            {getBtn(10).pressed && <circle cx="0" cy="0" r="15" fill="#ef4444" opacity="0.5" />}
                        </g>
                        <g transform={`translate(${520 + (gamepadState.axes[2] * 25)}, ${350 + (gamepadState.axes[3] * 25)})`}>
                            <circle cx="0" cy="0" r="30" fill="#111827" stroke="#374151" strokeWidth="2" />
                            <circle cx="0" cy="0" r="25" fill="#1f2937" />
                            <circle cx="0" cy="0" r="20" fill="none" stroke="#374151" strokeWidth="1" strokeDasharray="2 2" />
                            {getBtn(11).pressed && <circle cx="0" cy="0" r="15" fill="#ef4444" opacity="0.5" />}
                        </g>

                        {/* --- MENU BUTTONS --- */}
                        <path d="M 240 120 L 250 120 L 255 150 L 235 150 Z" fill={getBtn(8).pressed ? "#60a5fa" : "#9ca3af"} />
                        <path d="M 550 120 L 560 120 L 565 150 L 545 150 Z" fill={getBtn(9).pressed ? "#60a5fa" : "#9ca3af"} />
                        
                        <circle cx="400" cy="350" r="18" fill={getBtn(16).pressed ? "#60a5fa" : "#111827"} stroke="#374151" />
                        <path d="M395 350 L400 345 L405 350 M395 350 L395 355 L405 355 L405 350" stroke={getBtn(16).pressed ? "#fff" : "#9ca3af"} strokeWidth="2" fill="none" />

                    </svg>
                  </div>
                  <div className="badge badge-ghost font-mono mt-4 opacity-50">{gamepadState.id.split('(')[0]}</div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: DIAGNOSTICS & TOUCH */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              
              <div className="card bg-base-100 shadow-xl border border-white/5">
                <div className="card-body p-6">
                   <h2 className="card-title text-base-content flex items-center gap-2 text-sm uppercase tracking-widest opacity-70">
                    <Fingerprint className="w-4 h-4 text-blue-400" /> Touchpad Activity
                  </h2>
                  <div className="w-full aspect-[2/1] bg-base-300 rounded-lg relative overflow-hidden border border-base-content/10 mt-2">
                     <div className="absolute inset-0 opacity-10" 
                          style={{backgroundImage: 'linear-gradient(to right, #888 1px, transparent 1px), linear-gradient(to bottom, #888 1px, transparent 1px)', backgroundSize: '20px 20px'}}>
                     </div>
                     {getBtn(17).pressed && (
                        <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center animate-pulse">
                            <span className="font-bold text-blue-200">CLICK DETECTED</span>
                        </div>
                     )}
                     {(gamepadState.axes.length > 5) ? (
                         <div 
                            className="absolute w-4 h-4 bg-purple-500 rounded-full shadow-lg shadow-purple-500/50 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-75"
                            style={{
                                left: `${(gamepadState.axes[4] + 1) * 50}%`,
                                top: `${(gamepadState.axes[5] + 1) * 50}%`
                            }}
                         />
                     ) : (
                         <div className="absolute bottom-2 right-2 text-[10px] text-base-content/30 max-w-[150px] text-right">
                             * Gestures require WebHID. <br/> Monitoring click only.
                         </div>
                     )}
                  </div>
                </div>
              </div>

              <div className="card bg-base-100 shadow-xl border border-white/5">
                <div className="card-body p-5">
                  <h2 className="card-title text-base-content flex items-center gap-2 text-sm uppercase tracking-widest opacity-70">
                    <Target className="w-4 h-4" /> Stick Drift
                  </h2>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="bg-base-200 p-3 rounded-lg text-center">
                        <div className="text-xs opacity-50 mb-1">LEFT</div>
                        <div className={`font-mono ${isDrifting(gamepadState.axes[0], gamepadState.axes[1]) ? "text-error" : "text-success"}`}>
                            {Math.max(Math.abs(gamepadState.axes[0]), Math.abs(gamepadState.axes[1])).toFixed(3)}
                        </div>
                    </div>
                    <div className="bg-base-200 p-3 rounded-lg text-center">
                        <div className="text-xs opacity-50 mb-1">RIGHT</div>
                        <div className={`font-mono ${isDrifting(gamepadState.axes[2], gamepadState.axes[3]) ? "text-error" : "text-success"}`}>
                            {Math.max(Math.abs(gamepadState.axes[2]), Math.abs(gamepadState.axes[3])).toFixed(3)}
                        </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card bg-base-100 shadow-xl border border-white/5">
                <div className="card-body p-5">
                   <h2 className="card-title text-base-content flex items-center gap-2 text-sm uppercase tracking-widest opacity-70">
                    <MousePointer2 className="w-4 h-4" /> Trigger Depth
                  </h2>
                  <div className="flex gap-4 mt-2 items-end h-24">
                     <div className="flex-1 flex flex-col gap-2 h-full">
                        <div className="w-full bg-base-300 rounded-t-lg relative overflow-hidden flex-1">
                            <div className="absolute bottom-0 left-0 right-0 bg-blue-500 transition-all duration-75"
                                 style={{height: `${getBtn(6).value * 100}%`}} />
                        </div>
                        <div className="text-center text-xs font-mono">L2</div>
                     </div>
                     <div className="flex-1 flex flex-col gap-2 h-full">
                        <div className="w-full bg-base-300 rounded-t-lg relative overflow-hidden flex-1">
                            <div className="absolute bottom-0 left-0 right-0 bg-blue-500 transition-all duration-75"
                                 style={{height: `${getBtn(7).value * 100}%`}} />
                        </div>
                        <div className="text-center text-xs font-mono">R2</div>
                     </div>
                  </div>
                </div>
              </div>

               <button 
                    className="btn btn-outline w-full gap-2 border-white/10 hover:bg-white/5 hover:border-white/20"
                    onClick={testVibration} 
                    disabled={!vibrationSupported}
                >
                    <Zap className={vibrationSupported ? "text-yellow-400" : "text-base-content/20"} /> 
                    {vibrationSupported ? "Test Vibration" : "No Rumble"}
               </button>

            </div>
          </div>
        ) : (
          <div className="hero min-h-[60vh] bg-base-200 rounded-3xl border-2 border-dashed border-base-content/10">
            <div className="hero-content text-center">
              <div className="max-w-md">
                <div className="w-24 h-24 mx-auto bg-base-100 rounded-full flex items-center justify-center mb-6 shadow-xl">
                    <Gamepad2 className="w-12 h-12 text-primary" />
                </div>
                <h1 className="text-4xl font-bold opacity-90">Connect Controller</h1>
                <p className="py-6 opacity-60">
                    Connect PS5 or PS4 controller via USB/Bluetooth.
                    <br/>
                    <span className="font-bold text-primary">Press 'X' or 'PS'</span> to start.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ControllerTester;