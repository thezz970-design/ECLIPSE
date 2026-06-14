export function processPolaroid(imageFile: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;
        
        // Polaroid dimensions
        const frameW = 320;
        const frameH = 400;
        const photoSize = 280;
        const padding = 20;
        
        canvas.width = frameW;
        canvas.height = frameH;
        
        // White frame background
        ctx.fillStyle = '#F5F0E6';
        ctx.fillRect(0, 0, frameW, frameH);
        
        // Process image onto offscreen canvas
        const imgCanvas = document.createElement('canvas');
        const imgCtx = imgCanvas.getContext('2d')!;
        imgCanvas.width = photoSize;
        imgCanvas.height = photoSize;
        
        // Draw and crop to square
        const aspect = img.width / img.height;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (aspect > 1) {
          sx = (img.width - img.height) / 2;
          sw = img.height;
        } else {
          sy = (img.height - img.width) / 2;
          sh = img.width;
        }
        imgCtx.drawImage(img, sx, sy, sw, sh, 0, 0, photoSize, photoSize);
        
        // Get pixel data
        const imageData = imgCtx.getImageData(0, 0, photoSize, photoSize);
        const data = imageData.data;
        const cx = photoSize / 2;
        const cy = photoSize / 2;
        const maxDist = Math.sqrt(cx * cx + cy * cy);
        
        for (let i = 0; i < data.length; i += 4) {
          const x = (i / 4) % photoSize;
          const y = Math.floor((i / 4) / photoSize);
          
          // Grayscale
          let gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          
          // Contrast boost (S-curve)
          gray = ((gray - 128) * 1.6) + 128;
          gray = Math.max(0, Math.min(255, gray));
          
          // Shadow crush
          if (gray < 60) gray *= 0.5;
          
          // Highlight boost
          if (gray > 200) gray = Math.min(255, gray + 15);
          
          // Vignette
          const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
          const vignette = 1 - (dist / maxDist) * 0.5;
          gray *= vignette;
          
          // Grain
          gray += (Math.random() - 0.5) * 16;
          gray = Math.max(0, Math.min(255, gray));
          
          // Sepia tint
          data[i] = Math.min(255, gray * 1.05);
          data[i + 1] = gray * 0.98;
          data[i + 2] = gray * 0.85;
        }
        
        imgCtx.putImageData(imageData, 0, 0);
        
        // Draw processed photo onto polaroid
        ctx.drawImage(imgCanvas, padding, padding);
        
        // Slight rotation for organic feel
        const finalCanvas = document.createElement('canvas');
        const finalCtx = finalCanvas.getContext('2d')!;
        finalCanvas.width = frameW + 20;
        finalCanvas.height = frameH + 20;
        finalCtx.translate(10, 10);
        finalCtx.rotate(-0.01);
        finalCtx.drawImage(canvas, 0, 0);
        
        resolve(finalCanvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(imageFile);
  });
}
