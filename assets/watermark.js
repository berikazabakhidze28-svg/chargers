// Use the actual monochrome ChargerX artwork, including its antialiased edges.
// The existing PNG is fully opaque, including the white background.
window.ChargerXMark = (() => {
  function canvas(width, height) {
    const layer = document.createElement('canvas');
    layer.width = width;
    layer.height = height;
    return layer;
  }

  async function load(src) {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.src = src;
    await image.decode();
    return image;
  }

  function makeInk(logo) {
    const ink = canvas(logo.naturalWidth, logo.naturalHeight);
    const ctx = ink.getContext('2d');
    ctx.drawImage(logo, 0, 0);
    const pixels = ctx.getImageData(0, 0, ink.width, ink.height);
    const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      // Black = solid ink, white = transparent, grey = partial coverage.
      data[i + 3] *= 1 - data[i] / 255;
      data[i] = data[i + 1] = data[i + 2] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    return ink;
  }

  function drawInk(ctx, ink, x, y, w, h, opacity) {
    const width = Math.max(1, Math.round(w)), height = Math.max(1, Math.round(h));
    const stamp = canvas(width, height);
    const mask = stamp.getContext('2d');
    mask.imageSmoothingQuality = 'high';
    mask.drawImage(ink, 0, 0, width, height);

    // Strengthen just the ink edges. Retain partial alpha at small sizes.
    const edge = mask.getImageData(0, 0, width, height);
    for (let i = 3; i < edge.data.length; i += 4) {
      const alpha = edge.data[i] / 255;
      edge.data[i] = 255 * alpha * (1 + .36 * (1 - alpha));
    }
    mask.putImageData(edge, 0, 0);

    // Choose a single light or dark ink for each photo from the area behind the lettering.
    const sample = canvas(40, 10).getContext('2d');
    sample.drawImage(ctx.canvas, x+w*.12, y+h*.32, w*.76, h*.36, 0, 0, 40, 10);
    const data = sample.getImageData(0, 0, 40, 10).data;
    let total = 0;
    for (let i = 0; i < data.length; i+=4) total += (data[i]*.2126 + data[i+1]*.7152 + data[i+2]*.0722)*data[i+3]/255 + 255-data[i+3];
    const light = total / 400 < 128;
    mask.globalCompositeOperation = 'source-in';
    mask.fillStyle = light ? '#dfe2e5' : '#26292e';
    mask.fillRect(0, 0, width, height);
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.shadowColor = light ? 'rgba(0,0,0,.85)' : 'rgba(255,255,255,.8)';
    ctx.shadowBlur = Math.max(.55, w * .0026);
    ctx.drawImage(stamp, Math.round(x), Math.round(y));
    ctx.restore();
  }

  async function apply(file) {
    const objectUrl = URL.createObjectURL(file);
    try {
      const [photo, logo] = await Promise.all([load(objectUrl), load('/logo-mark.png')]);
      const scale = Math.min(1, 2400 / Math.max(photo.naturalWidth, photo.naturalHeight));
      const output = canvas(Math.max(1, Math.round(photo.naturalWidth * scale)),
                            Math.max(1, Math.round(photo.naturalHeight * scale)));
      const ctx = output.getContext('2d');
      ctx.drawImage(photo, 0, 0, output.width, output.height);
      const ratio = logo.naturalHeight / logo.naturalWidth;
      const w = Math.min(output.width * .46, output.height * .8 / ratio);
      const h = w * ratio;
      drawInk(ctx, makeInk(logo), (output.width - w) / 2, (output.height - h) / 2, w, h, .32);

      const blob = await new Promise((resolve, reject) => {
        output.toBlob(value => value ? resolve(value) : reject(new Error('Watermark failed')), file.type, .92);
      });
      return new File([blob], file.name, { type: blob.type, lastModified: Date.now() });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }
  return { apply };
})();
