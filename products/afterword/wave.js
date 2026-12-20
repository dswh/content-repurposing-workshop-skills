// Fold a family of curves into a wave. The centre stays low to frame the text.
(() => {
  const canvas = document.getElementById("wave");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  function paint() {
    const { clientWidth: w, clientHeight: h } = canvas;
    const scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.scale(scale, scale);
    const spectrum = ctx.createLinearGradient(0, 0, w, 0);
    ["#6190ff", "#93c3ff", "#846def", "#e1c0ff", "#9063ff", "#789afc", "#d6acff", "#9457f7", "#737eff"]
      .forEach((color, i) => spectrum.addColorStop(i / 8, color));
    ctx.strokeStyle = spectrum;
    ctx.fillStyle = spectrum;
    ctx.globalCompositeOperation = "lighter";

    const gauss = (x, mean, width) => Math.exp(-(((x - mean) / width) ** 2));
    const center = h * .5;
    const amplitude = w < 791 ? .54 : w < 1010 ? .8 : 1;
    const peak = x => .056 + .29 * gauss(x,.092,.104) + .12 * gauss(x,.23,.07)
      + .062 * gauss(x,.44,.055) + .08 * gauss(x,.69,.06)
      + .33 * gauss(x,.91,.105);
    function y(x, depth, face) {
      const phase = x * 24 + Math.sin(x * 13 + .22) * .94 + .18;
      const twist = Math.sin(phase + depth * 2.8 + .24) * .73;
      const echo = Math.cos(x * 34 - depth * 2.2) * .31;
      return center + h * amplitude * peak(x) * (face ? -twist * .78 + echo : twist + echo);
    }

    function thread(depth, face, width, alpha) {
      ctx.lineWidth = width;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let px = -1; px <= w+2; px += 2) ctx.lineTo(px,y(px/w,depth,face));
      ctx.stroke();
    }

    for (const face of [true,false]) {
      for (const width of [55,29,15,8,4]) thread(.03,face,width,face ? .021 : .038);
      for (let n = 0; n <= 54; n++) {
        thread(n/54,face,n === 0 ? 1.25 : .72,
          (face ? .58 : 1) * (.09 + .37 * Math.exp(-n*.2)));
      }
      for (let i = 0; i < 15; i++) {
        ctx.globalAlpha = face ? .25 : .48;
        const step = w < 720 ? 3.3 : 5.3;
        for (let px = 0; px < w; px += step) {
          const size = .9 + i/26;
          ctx.fillRect(px,y(px/w,1+i/46,face),size,size);
        }
      }
    }

    const step = w < 720 ? 4 : 5;
    for (let px = 0; px < w; px += step) {
      const x = px / w;
      const length = h * peak(x) * (.2 + .69 * Math.abs(Math.sin(17*x+1))) * (.28 + .72 * Math.sin(px*6.7)**2);
      ctx.globalAlpha = .12 + .26 * (1 - Math.abs(x-.5)*2);
      ctx.fillRect(px, center-length*.5, 1.4, length);
    }
  }
  paint();
  window.addEventListener("resize", paint, {passive:true});
})();
