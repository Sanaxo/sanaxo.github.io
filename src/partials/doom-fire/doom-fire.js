const fireContainers = document.querySelectorAll('[data-js-fire-container]');

fireContainers.forEach((container) => {
  const canvas = container.querySelector('[data-js-fire-grid]');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;

  // Attribute aus dem Canvas auslesen (mit Fallbacks)
  const coolingFactor = parseInt(canvas.dataset.jsCoolingFactor, 10) || 2;
  const fireShift = parseInt(canvas.dataset.jsFireShift, 10) || 2;
  const fireSpeed = parseInt(canvas.dataset.jsFireSpeed, 10) || 60;

  // 1. Die 37 Doom-Feuerfarben als RGBA-Lookup-Tabelle (0 bis 36)
  const palette = [
    [7, 7, 7, 255], // 0
    [31, 7, 7, 255], // 1
    [47, 15, 7, 255], // 2
    [71, 15, 7, 255], // 3
    [87, 23, 7, 255], // 4
    [103, 31, 7, 255], // 5
    [119, 31, 7, 255], // 6
    [143, 39, 7, 255], // 7
    [159, 47, 7, 255], // 8
    [175, 63, 7, 255], // 9
    [191, 71, 7, 255], // 10
    [199, 71, 7, 255], // 11
    [223, 79, 7, 255], // 12
    [223, 87, 7, 255], // 13
    [223, 95, 7, 255], // 14
    [215, 95, 7, 255], // 15
    [215, 103, 15, 255], // 16
    [207, 111, 15, 255], // 17
    [207, 119, 15, 255], // 18
    [207, 127, 15, 255], // 19
    [207, 135, 23, 255], // 20
    [199, 135, 23, 255], // 21
    [199, 143, 23, 255], // 22
    [199, 151, 31, 255], // 23
    [191, 159, 31, 255], // 24
    [191, 167, 39, 255], // 25
    [191, 167, 47, 255], // 26
    [191, 175, 47, 255], // 27
    [183, 175, 47, 255], // 28
    [183, 183, 47, 255], // 29
    [183, 183, 55, 255], // 30
    [207, 207, 111, 255], // 31
    [223, 223, 159, 255], // 32
    [239, 239, 199, 255], // 33
    [255, 255, 255, 255], // 34
    [255, 255, 255, 255], // 35
    [255, 255, 255, 255], // 36
  ];

  const firePixels = new Uint8Array(width * height);

  for (let x = 0; x < width; x++) {
    firePixels[(height - 1) * width + x] = 36;
  }

  const updateFire = () => {
    for (let x = 0; x < width; x++) {
      for (let y = 1; y < height; y++) {
        const srcIdx = y * width + x;
        const heat = firePixels[srcIdx];

        if (heat === 0) {
          firePixels[(y - 1) * width + x] = 0;
        } else {
          // Horizontaler Versatz über fireShift
          const rand = Math.floor(Math.random() * (fireShift + 1));
          const dstX = x - rand + Math.floor(fireShift / 2);
          const dstY = y - 1;

          if (dstX >= 0 && dstX < width && dstY >= 0) {
            // Abkühlung über coolingFactor
            const decay = Math.floor(Math.random() * (coolingFactor + 1));
            const newHeat = heat - decay;
            firePixels[dstY * width + dstX] = newHeat > 0 ? newHeat : 0;
          }
        }
      }
    }
  };

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  // FPS-Steuerung basierend auf fire-speed
  const fpsInterval = 1000 / fireSpeed;
  let lastTime = performance.now();

  const loop = (timestamp) => {
    requestAnimationFrame(loop);

    const elapsed = timestamp - lastTime;

    if (elapsed > fpsInterval) {
      lastTime = timestamp - (elapsed % fpsInterval);

      updateFire();

      const len = firePixels.length;
      for (let i = 0; i < len; i++) {
        const color = palette[firePixels[i]];
        const idx = i * 4;

        data[idx] = color[0]; // R
        data[idx + 1] = color[1]; // G
        data[idx + 2] = color[2]; // B
        data[idx + 3] = color[3]; // A
      }

      ctx.putImageData(imgData, 0, 0);
    }
  };

  // Animation starten
  requestAnimationFrame(loop);
});
