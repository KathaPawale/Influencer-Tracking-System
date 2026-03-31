import { motion } from 'framer-motion';

const particles = [
  { size: 4, x: '10%', y: '20%', delay: 0 },
  { size: 6, x: '20%', y: '60%', delay: 0.5 },
  { size: 3, x: '80%', y: '30%', delay: 1 },
  { size: 5, x: '70%', y: '70%', delay: 1.5 },
  { size: 4, x: '90%', y: '50%', delay: 0.3 },
  { size: 7, x: '30%', y: '80%', delay: 0.8 },
  { size: 3, x: '50%', y: '15%', delay: 1.2 },
  { size: 5, x: '85%', y: '85%', delay: 0.6 },
];

export const FloatingParticles = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-primary/20"
          style={{
            width: particle.size,
            height: particle.size,
            left: particle.x,
            top: particle.y,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.3, 0.6, 0.3],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 4,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
      
      {/* Floating geometric shapes */}
      <motion.div
        className="absolute w-32 h-32 border border-primary/10 rounded-full"
        style={{ left: '5%', top: '30%' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="absolute w-20 h-20 border border-accent/10 rounded-lg"
        style={{ right: '10%', top: '20%' }}
        animate={{ rotate: -360 }}
        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="absolute w-16 h-16 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-xl"
        style={{ left: '15%', bottom: '20%' }}
        animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
};
