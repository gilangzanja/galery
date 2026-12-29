import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

const heroParticles = [
    { x: 60, y: 70 },
    { x: 150, y: 180 },
    { x: 100, y: 400 },
    { x: 230, y: 80 },
    { x: 260, y: 270 },
    { x: 330, y: 440 },
    { x: 390, y: 130 },
    { x: 460, y: 350 },
    { x: 520, y: 70 },
    { x: 570, y: 440 },
    { x: 640, y: 180 },
    { x: 690, y: 390 },
    { x: 760, y: 80 },
    { x: 810, y: 280 },
    { x: 900, y: 150 },
    { x: 930, y: 410 },
    { x: 60, y: 280 },
    { x: 250, y: 470 },
    { x: 510, y: 250 },
    { x: 850, y: 460 },
] as const;

type Particle = {
    x: number;
    y: number;
    velocityX: number;
    velocityY: number;
    turnIn: number;
};

export default function HeroParticles() {
    const particlesRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const isInView = useInView(particlesRef);
    const prefersReducedMotion = useReducedMotion();
    const shouldAnimate = isInView && prefersReducedMotion !== true;

    useEffect(() => {
        const container = particlesRef.current;
        const canvas = canvasRef.current;

        if (!container || !canvas) {
            return;
        }

        const activeContainer = container;
        const activeCanvas = canvas;
        const context = activeCanvas.getContext('2d');

        if (!context) {
            console.error('Unable to initialize the hero particle canvas.');
            return;
        }

        const drawingContext = context;
        let width = activeContainer.clientWidth || 1;
        let height = activeContainer.clientHeight || 1;
        let frameId = 0;
        let lastFrameTime = 0;
        let particleColor = '';

        const particles: Particle[] = heroParticles.map((origin) => {
            const angle = Math.random() * Math.PI * 2;
            const speed = 15 + Math.random() * 17;

            return {
                x: (origin.x / 1000) * width,
                y: (origin.y / 520) * height,
                velocityX: Math.cos(angle) * speed,
                velocityY: Math.sin(angle) * speed,
                turnIn: 1 + Math.random() * 2.5,
            };
        });

        function resizeCanvas() {
            const nextWidth = activeContainer.clientWidth || 1;
            const nextHeight = activeContainer.clientHeight || 1;
            const scaleX = nextWidth / width;
            const scaleY = nextHeight / height;

            particles.forEach((particle) => {
                particle.x *= scaleX;
                particle.y *= scaleY;
            });

            width = nextWidth;
            height = nextHeight;

            const pixelRatio = window.devicePixelRatio || 1;
            activeCanvas.width = Math.round(width * pixelRatio);
            activeCanvas.height = Math.round(height * pixelRatio);
            drawingContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        }

        function drawParticles() {
            drawingContext.clearRect(0, 0, width, height);

            const connectionDistance = Math.min(
                130,
                Math.max(
                    65,
                    Math.sqrt((width * height) / particles.length) * 0.85,
                ),
            );

            drawingContext.strokeStyle = particleColor;
            drawingContext.lineWidth = 1;

            for (let first = 0; first < particles.length; first += 1) {
                for (
                    let second = first + 1;
                    second < particles.length;
                    second += 1
                ) {
                    const start = particles[first];
                    const end = particles[second];
                    const distance = Math.hypot(
                        end.x - start.x,
                        end.y - start.y,
                    );

                    if (distance >= connectionDistance) {
                        continue;
                    }

                    drawingContext.globalAlpha =
                        0.18 * (1 - distance / connectionDistance);
                    drawingContext.beginPath();
                    drawingContext.moveTo(start.x, start.y);
                    drawingContext.lineTo(end.x, end.y);
                    drawingContext.stroke();
                }
            }

            drawingContext.fillStyle = particleColor;
            drawingContext.globalAlpha = 0.42;

            particles.forEach((particle) => {
                drawingContext.beginPath();
                drawingContext.arc(particle.x, particle.y, 2.3, 0, Math.PI * 2);
                drawingContext.fill();
            });

            drawingContext.globalAlpha = 1;
        }

        function updateParticleColor() {
            particleColor =
                getComputedStyle(document.documentElement)
                    .getPropertyValue('--olive')
                    .trim() || '#73712a';

            drawParticles();
        }

        function animate(timestamp: number) {
            const delta = Math.min((timestamp - lastFrameTime) / 1000, 0.05);
            lastFrameTime = timestamp;

            particles.forEach((particle) => {
                particle.turnIn -= delta;

                if (particle.turnIn <= 0) {
                    const turn = (Math.random() - 0.5) * 0.8;
                    const nextVelocityX =
                        particle.velocityX * Math.cos(turn) -
                        particle.velocityY * Math.sin(turn);

                    particle.velocityY =
                        particle.velocityX * Math.sin(turn) +
                        particle.velocityY * Math.cos(turn);
                    particle.velocityX = nextVelocityX;
                    particle.turnIn = 1.5 + Math.random() * 2.5;
                }

                particle.x += particle.velocityX * delta;
                particle.y += particle.velocityY * delta;

                if (particle.x < 2.3 || particle.x > width - 2.3) {
                    particle.velocityX *= -1;
                    particle.x = Math.max(
                        2.3,
                        Math.min(width - 2.3, particle.x),
                    );
                }

                if (particle.y < 2.3 || particle.y > height - 2.3) {
                    particle.velocityY *= -1;
                    particle.y = Math.max(
                        2.3,
                        Math.min(height - 2.3, particle.y),
                    );
                }
            });

            drawParticles();
            frameId = window.requestAnimationFrame(animate);
        }

        resizeCanvas();

        const resizeObserver = new ResizeObserver(resizeCanvas);
        resizeObserver.observe(activeContainer);

        const themeObserver = new MutationObserver(updateParticleColor);
        themeObserver.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class'],
        });

        updateParticleColor();

        if (shouldAnimate) {
            lastFrameTime = performance.now();
            frameId = window.requestAnimationFrame(animate);
        }

        return () => {
            window.cancelAnimationFrame(frameId);
            resizeObserver.disconnect();
            themeObserver.disconnect();
        };
    }, [isInView, prefersReducedMotion, shouldAnimate]);

    return (
        <div
            ref={particlesRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
            <canvas ref={canvasRef} className="size-full" />
        </div>
    );
}
