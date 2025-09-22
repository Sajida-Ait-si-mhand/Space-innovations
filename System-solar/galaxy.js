
// Animated white holes (stars) on the #galaxyCanvas background
const canvas = document.getElementById('galaxyCanvas');
if (canvas && canvas.getContext) {
  const ctx = canvas.getContext('2d');
  let width, height;
  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  // Generate stars with random initial positions and speeds
  const starsCount = 400;
  const stars = [];
  for (let i = 0; i < starsCount; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2.5 + 0.5, // some big, some small
      speed: 0.1 + Math.random() * 0.3,
      angle: Math.random() * 2 * Math.PI
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    stars.forEach(star => {
      // Move star in its direction
      star.x += Math.cos(star.angle) * star.speed;
      star.y += Math.sin(star.angle) * star.speed;

      // Wrap around screen edges
      if (star.x < 0) star.x = width;
      else if (star.x > width) star.x = 0;
      if (star.y < 0) star.y = height;
      else if (star.y > height) star.y = 0;

      // Draw star (white holes, some big, some small)
      ctx.beginPath();
      const gradient = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.size * 3);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.arc(star.x, star.y, star.size, 0, 2 * Math.PI);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
}