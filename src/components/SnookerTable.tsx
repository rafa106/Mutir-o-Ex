import React, { useRef, useState, useEffect } from 'react';
import { 
  Dribbble, RefreshCw, Trophy, Zap, HelpCircle, 
  Volume2, VolumeX, Sparkles, Target, Circle, AlertCircle
} from 'lucide-react';

interface Ball {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  isCue: boolean;
  isPocketed: boolean;
  scoreValue: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  life: number;
}

export default function SnookerTable() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Sound toggler state
  const [audioEnabled, setAudioEnabled] = useState(true);
  
  // Game state
  const [score, setScore] = useState(0);
  const [shotsCount, setShotsCount] = useState(0);
  const [lastEventText, setLastEventText] = useState('Dê sua tacada inicial na mesa de sinuca comunitária!');
  const [gameWon, setGameWon] = useState(false);

  // Mobile/Unified tactile aiming states
  const [sliderAngle, setSliderAngle] = useState(0); // 0 to 359 degrees
  const [sliderPower, setSliderPower] = useState(60); // 10% to 100%
  const [areBallsMoving, setAreBallsMoving] = useState(false);
  const [ballsLeft, setBallsLeft] = useState(10);

  // Direct dragging interactive states
  const [isAiming, setIsAiming] = useState(true); // Default to true so stick is shown
  const isDraggingOnBallRef = useRef(false);
  
  // Physics constants
  const FRICTION = 0.982;
  const RESTITUTION = 0.88; // bounce elastic absorption
  const BALL_RADIUS = 9;
  const POCKET_RADIUS = 15;

  // Mutable refs keeping the game status for loops
  const ballsRef = useRef<Ball[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const movingRef = useRef(false);
  const ballsLeftRef = useRef(10);

  // Sound Synthesizer function using Web Audio API
  const playSynthesizedSound = (type: 'clink' | 'pocket' | 'cushion' | 'shoot') => {
    if (!audioEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      if (type === 'clink') {
        // High pitched click of two balls hitting
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } else if (type === 'cushion') {
        // Lower sound for wood rail hitting
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.35, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else if (type === 'pocket') {
        // Bubble-drop satisfaction sound
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.setValueAtTime(150, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      } else if (type === 'shoot') {
        // Whoosh swoosh sound for cue stroke
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.18);
        
        // Minor haptics for compatible mobile phones
        if (navigator.vibrate) {
          navigator.vibrate(35);
        }
      }
    } catch (e) {
      // Audio permission block fallback
    }
  };

  // Spark Generator when ball drops
  const createExplosion = (x: number, y: number, color: string) => {
    for (let i = 0; i < 15; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        color,
        alpha: 1,
        life: 0.95 + Math.random() * 0.04
      });
    }
  };

  // Helper scaling coordinate mapper for responsive scaled canvas
  const getEventCoords = (clientX: number, clientY: number): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Proportional math preventing wrong offset on small responsive mobile viewports
    const rx = (clientX - rect.left) / rect.width;
    const ry = (clientY - rect.top) / rect.height;
    
    return {
      x: rx * 520,
      y: ry * 260
    };
  };

  // Setup/Reset game layout
  const resetTable = () => {
    const defaultBalls: Ball[] = [];
    
    // 1. Add Cue Ball (Branca) at left position
    defaultBalls.push({
      id: 0,
      x: 140,
      y: 130,
      vx: 0,
      vy: 0,
      radius: BALL_RADIUS,
      color: '#ffffff',
      isCue: true,
      isPocketed: false,
      scoreValue: 0
    });

    // 2. Add English 8-Ball Snooker rack in a perfect triangle at the right
    const startX = 350;
    const startY = 130;
    const spacingX = BALL_RADIUS * 1.75;
    const spacingY = BALL_RADIUS * 2.05;

    let ballIdCounter = 1;
    const colorsList = [
      '#f43f5e', // Rose/Red
      '#eab308', // Yellow
      '#3b82f6', // Sports Blue
      '#10b981', // Emerald
      '#1e293b', // Block 8-Ball (Black)
      '#f97316', // Bright Orange
      '#ec4899', // Hot Pink
      '#84cc16', // Lime Green
      '#06b6d4', // Cyan
      '#a855f7'  // Majestic Purple
    ];

    // Col 1 (1 ball)
    defaultBalls.push({
      id: ballIdCounter,
      x: startX,
      y: startY,
      vx: 0,
      vy: 0,
      radius: BALL_RADIUS,
      color: colorsList[0],
      isCue: false,
      isPocketed: false,
      scoreValue: 10
    });
    ballIdCounter++;

    // Col 2 (2 balls)
    for (let r = 0; r < 2; r++) {
      defaultBalls.push({
        id: ballIdCounter,
        x: startX + spacingX,
        y: startY - (spacingY / 2) + (r * spacingY),
        vx: 0,
        vy: 0,
        radius: BALL_RADIUS,
        color: colorsList[ballIdCounter % colorsList.length],
        isCue: false,
        isPocketed: false,
        scoreValue: 20
      });
      ballIdCounter++;
    }

    // Col 3 (3 balls)
    for (let r = 0; r < 3; r++) {
      defaultBalls.push({
        id: ballIdCounter,
        x: startX + (spacingX * 2),
        y: startY - spacingY + (r * spacingY),
        vx: 0,
        vy: 0,
        radius: BALL_RADIUS,
        color: colorsList[ballIdCounter % colorsList.length],
        isCue: false,
        isPocketed: false,
        scoreValue: 30
      });
      ballIdCounter++;
    }

    // Col 4 (4 balls)
    for (let r = 0; r < 4; r++) {
      defaultBalls.push({
        id: ballIdCounter,
        x: startX + (spacingX * 3),
        y: startY - (spacingY * 1.5) + (r * spacingY),
        vx: 0,
        vy: 0,
        radius: BALL_RADIUS,
        color: colorsList[ballIdCounter % colorsList.length],
        isCue: false,
        isPocketed: false,
        scoreValue: 50
      });
      ballIdCounter++;
    }

    ballsRef.current = defaultBalls;
    particlesRef.current = [];
    setScore(0);
    setShotsCount(0);
    setSliderAngle(0); // Point rightwards by default
    setSliderPower(60);
    setIsAiming(true);
    setGameWon(false);
    setBallsLeft(10);
    ballsLeftRef.current = 10;
    setLastEventText('Mesa remodelada profissionalmente! Ajuste a mira e faça a sua jogada!');
  };

  useEffect(() => {
    resetTable();
  }, []);

  // Main game animation loop
  useEffect(() => {
    let animId: number;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fixed internal coordinate system bounds
    const w = 520;
    const h = 260;

    // Pocket hole coordinate lists
    const pockets = [
      { x: 12, y: 12 },
      { x: w / 2, y: 8 },
      { x: w - 12, y: 12 },
      { x: 12, y: h - 12 },
      { x: w / 2, y: h - 8 },
      { x: w - 12, y: h - 12 }
    ];

    const updatePhysics = () => {
      const balls = ballsRef.current;
      
      // 1. Check if balls are in motion
      const currentlyMoving = balls.some(b => !b.isPocketed && (Math.abs(b.vx) > 0.05 || Math.abs(b.vy) > 0.05));
      if (currentlyMoving !== movingRef.current) {
        movingRef.current = currentlyMoving;
        setAreBallsMoving(currentlyMoving);
        // Automatically regain aiming stick when balls stop rolling
        if (!currentlyMoving) {
          setIsAiming(true);
        }
      }

      // 2. Move and bounce balls
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        if (b.isPocketed) continue;

        b.x += b.vx;
        b.y += b.vy;

        // Friction slow down
        b.vx *= FRICTION;
        b.vy *= FRICTION;

        // Force stop if rolling extremely slow
        if (Math.abs(b.vx) < 0.04) b.vx = 0;
        if (Math.abs(b.vy) < 0.04) b.vy = 0;

        // Felt cushion borders
        const leftLimit = 16 + b.radius;
        const rightLimit = w - 16 - b.radius;
        const topLimit = 16 + b.radius;
        const bottomLimit = h - 16 - b.radius;

        if (b.x < leftLimit) {
          b.x = leftLimit;
          b.vx = -b.vx * RESTITUTION;
          if (Math.abs(b.vx) > 0.3) playSynthesizedSound('cushion');
        } else if (b.x > rightLimit) {
          b.x = rightLimit;
          b.vx = -b.vx * RESTITUTION;
          if (Math.abs(b.vx) > 0.3) playSynthesizedSound('cushion');
        }

        if (b.y < topLimit) {
          b.y = topLimit;
          b.vy = -b.vy * RESTITUTION;
          if (Math.abs(b.vy) > 0.3) playSynthesizedSound('cushion');
        } else if (b.y > bottomLimit) {
          b.y = bottomLimit;
          b.vy = -b.vy * RESTITUTION;
          if (Math.abs(b.vy) > 0.3) playSynthesizedSound('cushion');
        }

        // Pocket checking
        for (const p of pockets) {
          const dist = Math.hypot(b.x - p.x, b.y - p.y);
          if (dist < POCKET_RADIUS + b.radius - 2) {
            b.isPocketed = true;
            b.vx = 0;
            b.vy = 0;
            createExplosion(b.x, b.y, b.color);
            playSynthesizedSound('pocket');

            // If white cue ball drops, reset it
            if (b.isCue) {
              setLastEventText('Oh não! A bola branca caiu na caçapa! Retornando...');
              setIsAiming(false);
              setTimeout(() => {
                b.x = 140;
                b.y = 130;
                b.vx = 0;
                b.vy = 0;
                b.isPocketed = false;
                setIsAiming(true);
              }, 1200);
            } else {
              // Pocketed target ball
              setScore(prev => {
                const ns = prev + b.scoreValue;
                const activeRemList = balls.filter(bl => !bl.isCue && !bl.isPocketed);
                
                // Track remaining balls
                if (activeRemList.length !== ballsLeftRef.current) {
                  ballsLeftRef.current = activeRemList.length;
                  setBallsLeft(activeRemList.length);
                }

                if (activeRemList.length === 0) {
                  setGameWon(true);
                  setLastEventText('EXTRAORDINÁRIO! Você encaçapou todas as bolas comunitárias! 🏆⭐');
                }
                return ns;
              });
              setLastEventText(`Bela Tacada! Bola encaçapada com sucesso (+${b.scoreValue} PTS).`);
            }
          }
        }
      }

      // Ball to ball collision mechanics
      for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
          const b1 = balls[i];
          const b2 = balls[j];
          if (b1.isPocketed || b2.isPocketed) continue;

          const dx = b2.x - b1.x;
          const dy = b2.y - b1.y;
          const dist = Math.hypot(dx, dy);
          const minDist = b1.radius + b2.radius;

          if (dist < minDist) {
            // Un-overlap to prevent stuck spheres
            const overlap = minDist - dist;
            const nx = dx / (dist || 1);
            const ny = dy / (dist || 1);

            b1.x -= nx * overlap * 0.5;
            b1.y -= ny * overlap * 0.5;
            b2.x += nx * overlap * 0.5;
            b2.y += ny * overlap * 0.5;

            // Momentum vector formulas
            const kx = b1.vx - b2.vx;
            const ky = b1.vy - b2.vy;
            const pVal = 2 * (nx * kx + ny * ky) / 2;

            b1.vx -= nx * pVal * RESTITUTION;
            b1.vy -= ny * pVal * RESTITUTION;
            b2.vx += nx * pVal * RESTITUTION;
            b2.vy += ny * pVal * RESTITUTION;

            if (Math.abs(pVal) > 0.25) {
              playSynthesizedSound('clink');
            }
          }
        }
      }

      // Keep updated count
      const activeRemListCount = balls.filter(bl => !bl.isCue && !bl.isPocketed).length;
      if (activeRemListCount !== ballsLeftRef.current) {
        ballsLeftRef.current = activeRemListCount;
        setBallsLeft(activeRemListCount);
      }

      // Particle update
      const parts = particlesRef.current;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.alpha *= p.life;
        if (p.alpha < 0.05) {
          parts.splice(i, 1);
        }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. Mahogany Solid Outer Frame Wood Design
      ctx.fillStyle = '#2d1502'; // Intense dark redwood border
      ctx.fillRect(0, 0, w, h);

      // Gold-metallic rail edge highlights
      ctx.fillStyle = '#ca8a04'; 
      ctx.fillRect(8, 0, w - 16, 3);
      ctx.fillRect(8, h - 3, w - 16, 3);
      ctx.fillRect(0, 8, 3, h - 16);
      ctx.fillRect(w - 3, 8, 3, h - 16);

      // 2. Cushion Felt Inner Line (Forest Green)
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(8, 8, w - 16, h - 16);

      // 3. Luxurious High-contrast Coral Emerald Felt main board
      ctx.fillStyle = '#0b5a4d'; // Dynamic Deep Ocean Felt
      ctx.fillRect(16, 16, w - 32, h - 32);

      // 4. White Chalk alignment lines & semi-circle (D-Zone)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(140, h / 2, 42, Math.PI / 2, -Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(140, 16);
      ctx.lineTo(140, h - 16);
      ctx.stroke();

      // 5. Draw Deep pockets with silver metal frames
      for (const p of pockets) {
        // Chromium metallic ring
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, POCKET_RADIUS, 0, Math.PI * 2);
        ctx.fill();

        // Dark pocket hole interior depth
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.arc(p.x, p.y, POCKET_RADIUS - 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Draw 3D glossy Billiard Spheres
      const balls = ballsRef.current;
      for (const b of balls) {
        if (b.isPocketed) continue;

        // Ambient contact shadow below the ball
        ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
        ctx.beginPath();
        ctx.arc(b.x + 1.2, b.y + 1.2, b.radius, 0, Math.PI * 2);
        ctx.fill();

        // Standard flat sphere color fill
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();

        // 3D Spherical Radial highlight gloss overlay
        const rGrad = ctx.createRadialGradient(
          b.x - b.radius * 0.35,
          b.y - b.radius * 0.35,
          b.radius * 0.08,
          b.x,
          b.y,
          b.radius
        );
        rGrad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
        rGrad.addColorStop(0.3, 'rgba(255, 255, 255, 0.15)');
        rGrad.addColorStop(0.75, 'rgba(0, 0, 0, 0.22)');
        rGrad.addColorStop(1, 'rgba(0, 0, 0, 0.55)');

        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();

        // Specific detail numbering for the black 8-ball
        if (b.color === '#1e293b') {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius * 0.45, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#020617';
          ctx.font = 'bold 5px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('8', b.x, b.y);
        }
      }

      // 7. Draw explosion particles
      const parts = particlesRef.current;
      for (const p of parts) {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2 + Math.random() * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1.0; // Reset canvas transparency

      // 8. Draw Unified Shooting Cue stick!
      const cueBall = balls.find(b => b.isCue && !b.isPocketed);
      if (cueBall && isAiming && !gameWon && !areBallsMoving) {
        const rad = sliderAngle * (Math.PI / 180);
        const ratio = sliderPower / 100;
        const currentPower = ratio * 110; // represent in virtual pixels

        // A. Sleek custom Teal laser direction Pointer pointing forward
        ctx.strokeStyle = 'rgba(20, 184, 166, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(cueBall.x, cueBall.y);
        const guideX = cueBall.x + Math.cos(rad) * 250;
        const guideY = cueBall.y + Math.sin(rad) * 250;
        ctx.lineTo(guideX, guideY);
        ctx.stroke();
        ctx.setLineDash([]); // clear

        // Target target point dot
        ctx.strokeStyle = 'rgba(20, 184, 166, 0.85)';
        ctx.fillStyle = 'rgba(20, 184, 166, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(guideX, guideY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // B. Polished wood cue stick pointing forward from behind the cueBall
        const cueLength = 160;
        const offset = 18 + currentPower * 0.25; // Pull back motion
        
        const endX = cueBall.x - Math.cos(rad) * offset;
        const endY = cueBall.y - Math.sin(rad) * offset;

        const startX = cueBall.x - Math.cos(rad) * (offset + cueLength);
        const startY = cueBall.y - Math.sin(rad) * (offset + cueLength);

        // Mahogany wood cue handle stream
        ctx.strokeStyle = '#b45309'; // amber wood
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Textured black rubber grip on the back handle
        const gripFactor = 55;
        const gripEndX = startX + Math.cos(rad) * gripFactor;
        const gripEndY = startY + Math.sin(rad) * gripFactor;
        ctx.strokeStyle = '#1e293b'; // slate rubber grip
        ctx.lineWidth = 5.0; // slightly thicker
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(gripEndX, gripEndY);
        ctx.stroke();

        // White Ivory ferrule/tip holder
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(endX - Math.cos(rad) * 4, endY - Math.sin(rad) * 4);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Blue chalk tip at the direct end of the cue
        ctx.strokeStyle = '#0284c7'; // Chalk Blue
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(endX - Math.cos(rad) * 1.5, endY - Math.sin(rad) * 1.5);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // C. Circular pulsing cue dashboard HUD indicators
        ctx.fillStyle = `rgba(20, 184, 166, ${0.08 + ratio * 0.38})`;
        ctx.beginPath();
        ctx.arc(cueBall.x, cueBall.y, currentPower * 0.4 + 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`FORÇA: ${Math.round(ratio * 100)}%`, cueBall.x, cueBall.y - 18);
        ctx.fillText(`MIRA: ${sliderAngle}°`, cueBall.x, cueBall.y + 22);
      }
    };

    const runFrame = () => {
      updatePhysics();
      draw();
      animId = requestAnimationFrame(runFrame);
    };

    animId = requestAnimationFrame(runFrame);
    return () => cancelAnimationFrame(animId);
  }, [isAiming, sliderAngle, sliderPower, audioEnabled, gameWon]);

  // Unified dragging tracker for clicks & touches
  const trackDragCoords = (clientX: number, clientY: number) => {
    const coords = getEventCoords(clientX, clientY);
    const cueBall = ballsRef.current.find(b => b.isCue && !b.isPocketed);

    if (cueBall) {
      // Calculate angle in degrees from cue ball to pointer
      const dx = cueBall.x - coords.x;
      const dy = cueBall.y - coords.y;
      
      const rad = Math.atan2(dy, dx);
      let deg = Math.round(rad * (180 / Math.PI));
      if (deg < 0) deg += 360;
      setSliderAngle(deg);

      // Calculate power distance (0 to 110 max pixels)
      const dist = Math.hypot(dx, dy);
      const ratio = Math.min(dist / 110, 1.0);
      setSliderPower(Math.max(10, Math.round(ratio * 100)));
    }
  };

  // MOUSE EVENT HANDLERS
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameWon || areBallsMoving) return;
    const coords = getEventCoords(e.clientX, e.clientY);

    const cueBall = ballsRef.current.find(b => b.isCue && !b.isPocketed);
    if (cueBall) {
      const dist = Math.hypot(coords.x - cueBall.x, coords.y - cueBall.y);
      if (dist < 40) { // High tolerance touch target
        isDraggingOnBallRef.current = true;
        setIsAiming(true);
        trackDragCoords(e.clientX, e.clientY);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingOnBallRef.current) return;
    trackDragCoords(e.clientX, e.clientY);
  };

  const handleMouseUp = () => {
    if (!isDraggingOnBallRef.current) return;
    isDraggingOnBallRef.current = false;
    triggerShot();
  };

  // MOBILE TOUCH EVENT HANDLERS
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (gameWon || areBallsMoving) return;
    if (e.cancelable) e.preventDefault(); // Prevent iOS drag actions

    const touch = e.touches[0];
    const coords = getEventCoords(touch.clientX, touch.clientY);

    const cueBall = ballsRef.current.find(b => b.isCue && !b.isPocketed);
    if (cueBall) {
      const dist = Math.hypot(coords.x - cueBall.x, coords.y - cueBall.y);
      if (dist < 45) { // Extra finger safety radius
        isDraggingOnBallRef.current = true;
        setIsAiming(true);
        trackDragCoords(touch.clientX, touch.clientY);
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDraggingOnBallRef.current) return;
    if (e.cancelable) e.preventDefault();
    const touch = e.touches[0];
    trackDragCoords(touch.clientX, touch.clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDraggingOnBallRef.current) return;
    if (e.cancelable) e.preventDefault();
    isDraggingOnBallRef.current = false;
    triggerShot();
  };

  // COMMON ACTION FUNCTION TRIGGERING SHOT
  const triggerShot = () => {
    const balls = ballsRef.current;
    const cueBall = balls.find(b => b.isCue && !b.isPocketed);
    if (cueBall) {
      const rad = sliderAngle * (Math.PI / 180);
      const ratio = sliderPower / 100;
      const shotVelocityFactor = 12.5; // conversion velocity factor

      cueBall.vx = Math.cos(rad) * ratio * shotVelocityFactor;
      cueBall.vy = Math.sin(rad) * ratio * shotVelocityFactor;

      setShotsCount(prev => prev + 1);
      playSynthesizedSound('shoot');
      setIsAiming(false); // Hide stick while rolling
      setLastEventText('Tiro efetuado da bola branca! Dispersando energia na mesa.');
    }
  };

  // Touch adjustment buttons rotate cue stick direction
  const rotateAimByDegrees = (delta: number) => {
    if (areBallsMoving || gameWon) return;
    setIsAiming(true);
    setSliderAngle(prev => {
      let next = (prev + delta) % 360;
      if (next < 0) next += 360;
      return next;
    });
  };

  // Handling custom manual slider changes
  const handleSliderAngleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (areBallsMoving || gameWon) return;
    setSliderAngle(parseInt(e.target.value));
    setIsAiming(true);
  };

  const handleSliderPowerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (areBallsMoving || gameWon) return;
    setSliderPower(parseInt(e.target.value));
    setIsAiming(true);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col" id="ex-snooker-lounge">
      
      {/* SHINY CORES SNOOKER BAR BRAND HEADER */}
      <div className="bg-gradient-to-r from-teal-950 via-slate-950 to-emerald-950 px-5 py-4 flex justify-between items-center border-b border-slate-800">
        
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-500/15 text-emerald-400 rounded-xl border border-emerald-500/10 animate-pulse">
            <Dribbble className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-medium text-slate-100 text-sm flex items-center gap-1.5 leading-snug">
              Mesa Snooker Club EX <span className="text-[9px] bg-emerald-400 text-slate-950 px-1 py-0.2 rounded-sm font-mono font-black">MOBILE PRÓ</span>
            </h4>
            <p className="text-[11px] text-slate-400">Canal de Lazer e Integração • Toque no Taco ou use o Console</p>
          </div>
        </div>

        {/* Sound option */}
        <button
          onClick={() => setAudioEnabled(!audioEnabled)}
          className={`p-2 rounded-lg transition ${
            audioEnabled ? 'bg-slate-800 text-emerald-400' : 'bg-slate-950 text-slate-600'
          }`}
          title={audioEnabled ? "Desativar Som" : "Ativar Som"}
        >
          {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

      </div>

      <div className="p-5 flex flex-col items-center">
        
        {/* GLOSS SCOREBOARD STATISTICS */}
        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4 text-center">
          <div className="bg-slate-950/80 rounded-xl p-2.5 border border-slate-850">
            <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 font-bold block">Pontuação</span>
            <span className="text-sm font-display font-black text-emerald-400">{score} PTS</span>
          </div>
          
          <div className="bg-slate-950/80 rounded-xl p-2.5 border border-slate-850">
            <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 font-bold block">Tacadas Ativas</span>
            <span className="text-sm font-display font-black text-slate-200">{shotsCount}</span>
          </div>

          <div className="bg-slate-950/80 rounded-xl p-2.5 border border-slate-850">
            <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 font-bold block">Bolas na Mesa</span>
            <span className="text-sm font-display font-black text-teal-400">{ballsLeft} / 10</span>
          </div>

          <div className="bg-slate-950/80 rounded-xl p-2.5 border border-slate-850 flex items-center justify-center">
            <button
              onClick={resetTable}
              className="w-full h-full py-1.5 bg-emerald-600/95 hover:bg-emerald-500 hover:text-white active:scale-95 text-white font-semibold text-[11px] rounded-lg shadow-sm transition flex items-center justify-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Organizar
            </button>
          </div>
        </div>

        {/* FULL ASPECT RATIO DYNAMIC MOBILE CANVAS WRAPPER */}
        <div 
          ref={containerRef}
          className="relative bg-[#211105] p-2 sm:p-2.5 rounded-2xl border border-emerald-500/25 shadow-2xl flex items-center justify-center w-full max-w-[536px] overflow-hidden select-none"
        >
          <canvas
            ref={canvasRef}
            width={520}
            height={260}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="w-full h-auto aspect-2 border border-slate-950 rounded-lg shadow-2xl block bg-[#104b40] select-none touch-none"
            style={{ touchAction: 'none' }}
          />

          {/* Victory Overlay Screen */}
          {gameWon && (
            <div className="absolute inset-0 bg-slate-950/92 backdrop-blur-xs flex flex-col justify-center items-center gap-3 p-6 text-center animate-fade-in">
              <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-full animate-bounce">
                <Trophy className="w-10 h-10" />
              </div>
              <h5 className="font-display font-black text-xl text-white">Excelente Jogo! Vitória Comunitária!</h5>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Você limpou com sucesso todos os alvos em <strong>{shotsCount} tacadas</strong> somando <strong>{score} pontos</strong> de fraternidade!
              </p>
              <button
                onClick={resetTable}
                className="px-5 py-2.5 bg-emerald-500 text-slate-950 hover:bg-emerald-400 font-bold text-xs rounded-xl shadow-lg transition transform hover:scale-105"
              >
                Resetar e Jogar Novamente
              </button>
            </div>
          )}
        </div>

        {/* PRECISE CONSONE CONTROLS PANEL FOR CONVENENT MOBILE PLAY */}
        <div className="w-full mt-4 bg-slate-950/80 rounded-xl p-4 border border-slate-850/90 space-y-3">
          
          <div className="flex items-center justify-between border-b border-slate-850 pb-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-teal-400" />
              Console de Mira de Alta Precisão (Compatível iOS / Android)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* ANGLE CALIBRATION */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Mirar Direção:</span>
                <span className="text-teal-400 font-mono font-bold">{sliderAngle}°</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => rotateAimByDegrees(-5)}
                  disabled={areBallsMoving || gameWon}
                  className="px-2 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-400 hover:bg-slate-800 hover:text-white transition disabled:opacity-30"
                  title="Girar -5 graus"
                >
                  -5°
                </button>
                <button
                  onClick={() => rotateAimByDegrees(-1)}
                  disabled={areBallsMoving || gameWon}
                  className="px-1.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-bold text-teal-400 hover:bg-slate-800 transition disabled:opacity-30"
                  title="Ajustar -1 grau"
                >
                  -1°
                </button>
                <input
                  type="range"
                  min="0"
                  max="359"
                  value={sliderAngle}
                  onChange={handleSliderAngleChange}
                  disabled={areBallsMoving || gameWon}
                  className="flex-1 accent-teal-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
                <button
                  onClick={() => rotateAimByDegrees(1)}
                  disabled={areBallsMoving || gameWon}
                  className="px-1.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-bold text-teal-400 hover:bg-slate-800 transition disabled:opacity-30"
                  title="Ajustar +1 grau"
                >
                  +1°
                </button>
                <button
                  onClick={() => rotateAimByDegrees(5)}
                  disabled={areBallsMoving || gameWon}
                  className="px-2 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-400 hover:bg-slate-800 hover:text-white transition disabled:opacity-30"
                  title="Girar +5 graus"
                >
                  +5°
                </button>
              </div>
            </div>

            {/* POWER PULLBACK */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-medium">Força / Tensão:</span>
                <span className="text-orange-400 font-mono font-bold">{sliderPower}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-500">MIN</span>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={sliderPower}
                  onChange={handleSliderPowerChange}
                  disabled={areBallsMoving || gameWon}
                  className="flex-1 accent-orange-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer text-slate-300"
                />
                <span className="text-[10px] font-mono text-orange-500 font-bold">MAX</span>
              </div>
            </div>

          </div>

          {/* DUAL BUTTON DECKS */}
          <div className="flex gap-2.5 pt-1">
            <button
              onClick={() => rotateAimByDegrees(0)}
              disabled={areBallsMoving || gameWon}
              className="flex-1 text-[11px] font-bold bg-slate-900 hover:bg-slate-850 hover:text-white text-slate-300 border border-slate-800 py-2.5 rounded-lg transition disabled:opacity-30"
            >
              Focar Tacada 📍
            </button>
            <button
              onClick={triggerShot}
              disabled={areBallsMoving || gameWon || !isAiming}
              className={`flex-[2] text-xs font-black tracking-widest py-2.5 rounded-lg transition transform active:scale-95 text-slate-950 flex items-center justify-center gap-1.5 ${
                areBallsMoving || gameWon || !isAiming
                  ? 'bg-slate-800 text-slate-600 cursor-not-allowed shadow-none'
                  : 'bg-gradient-to-r from-teal-400 via-emerald-400 to-lime-300 hover:opacity-90 shadow-md shadow-teal-500/10'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-slate-950 fill-current" />
              CONFIRMAR TACADA! 🎱
            </button>
          </div>

        </div>

        {/* NOTIFICATOR CHICKLET FEED */}
        <div className="mt-4 w-full bg-slate-950/60 rounded-xl p-3 border border-slate-850 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5 animate-pulse" />
          <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
            {lastEventText}
          </p>
        </div>

        {/* MOBILE GUIDES PANEL */}
        <div className="mt-3.5 w-full bg-slate-900 border border-slate-850 p-3 rounded-lg text-slate-400 flex gap-2 text-[10px]">
          <HelpCircle className="w-4 h-4 text-slate-500 flex-shrink-0" />
          <div className="leading-relaxed">
            <strong>Instruções de mobilidade e mobilização:</strong> Arraste diretamente o dedo a partir da bola branca (Branca) para mirar e puxar a força ou, para uma experiência 100% confortável em smartphones (iOS e Android), use o <strong>Console de Mira</strong> para realizar ajustes finos de 1 grau e clique no botão verde para disparar! Encaçape todas as 10 bolas comunitárias coloridas.
          </div>
        </div>

      </div>

    </div>
  );
}
