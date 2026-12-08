export const CANVAS_W = 720;
export const CANVAS_H = 1280;
export const TITLE_DURATION = 2.6;
export const MORAL_DURATION = 3.2;

function hashString(str) {
  let h = 0;
  for (let i = 0; i < String(str || '').length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function parseSceneSpec(scene) {
  const visualPrompt = scene?.visualPrompt || '';
  const narration = scene?.narration || '';
  const tagMatch = visualPrompt.match(
    /\[actors:([^|\]]*)\|loc:([^|\]]*)\|objs:([^|\]]*)\|action:([^\]]*)\]/
  );
  if (tagMatch) {
    return {
      actors: tagMatch[1].split(',').map((s) => s.trim()).filter(Boolean),
      location: tagMatch[2].trim() || 'village',
      objects: tagMatch[3].split(',').map((s) => s.trim()).filter(Boolean),
      action: tagMatch[4].trim() || 'storytelling',
    };
  }

  const lower = `${visualPrompt} ${narration}`.toLowerCase();
  const actors = [];
  if (/\bking\b|\bqueen\b|ರಾಜ|ರಾಣಿ/.test(lower)) actors.push('king');
  if (/\bsage\b|\bguru\b|ಋಷಿ|ಅಜ್ಜಿ/.test(lower)) actors.push('sage');
  if (/\bfarmer\b|\bfisherman\b|\bvillager\b|ರೈತ/.test(lower)) actors.push('farmer');
  if (/\bboy\b|\bgirl\b|\bchild\b|ಹುಡುಗ|ಹುಡುಗಿ|ಮಗು/.test(lower)) actors.push('child');
  if (/\badventurer\b|\bexplorer\b|ಸಾಹಸಿ/.test(lower)) actors.push('adventurer');
  if (/\bcalf\b|ಕರು/.test(lower)) actors.push('calf');
  if (/\bcow\b|\bpunyakoti\b|ಹಸು|ಪುಣ್ಯಕೋಟಿ/.test(lower)) actors.push('cow');
  if (/\btiger\b|ಹುಲಿ/.test(lower)) actors.push('tiger');
  if (/\blion\b|ಸಿಂಹ/.test(lower)) actors.push('lion');
  if (/\belephant\b|ಆನೆ/.test(lower)) actors.push('elephant');
  if (/\brabbit\b|\bhare\b|\bbunny\b|ಮೊಲ/.test(lower)) actors.push('rabbit');
  if (/\bfox\b|\bjackal\b|ನರಿ/.test(lower)) actors.push('fox');
  if (/\bmonkey\b|ಕೋತಿ/.test(lower)) actors.push('monkey');
  if (/\bcrow\b|\bsparrow\b|\bbird\b|\bpeacock\b|ಕಾಗೆ|ಹಕ್ಕಿ|ನವಿಲು/.test(lower)) actors.push('bird');
  if (/\bfish\b|\bturtle\b|ಮೀನು|ಆಮೆ/.test(lower)) actors.push('fish');
  if (/\bdragon\b|\bfairy\b|ಡ್ರ್ಯಾಗನ್/.test(lower)) actors.push('dragon');
  if (/\bdeer\b|\bhorse\b|ಜಿಂಕೆ|ಕುದುರೆ/.test(lower)) actors.push('deer');
  if (actors.length === 0) actors.push('storyteller');

  let location = 'village';
  if (/garden|flower|seed|plant|ತೋಟ|ಹೂವು|ಬೀಜ/.test(lower)) location = 'garden';
  else if (/palace|castle|throne|ಅರಮನೆ/.test(lower)) location = 'palace';
  else if (/temple|shrine|ದೇವಸ್ಥಾನ/.test(lower)) location = 'temple';
  else if (/river|ocean|sea|lake|pond|well|boat|ನದಿ|ಸಮುದ್ರ|ಕೆರೆ/.test(lower)) location = 'river';
  else if (/mountain|hill|cave|ಬೆಟ್ಟ|ಗುಹೆ/.test(lower)) location = 'mountain';
  else if (/forest|jungle|woods|ಕಾಡು/.test(lower)) location = 'forest';

  let action = 'storytelling';
  if (/cry|crying|cried|weep|tears|sad|ಅಳು|ಅತ್ತಿತು/.test(lower)) action = 'crying';
  else if (/jump|jumped|leap|leaped|pounce|ಜಿಗಿ|ಹಾರಿದ/.test(lower)) action = 'jumping';
  else if (/graze|grazing|eat|eating|drink|milk|ಮೇಯ|ತಿನ್ನು|ಕುಡಿ|ಹಾಲುಣಿಸಿ/.test(lower)) action = 'grazing';
  else if (/plant|sow|dig|seed|ನೆಟ್ಟ/.test(lower)) action = 'planting';
  else if (/water|pour|sprinkle|rain|ನೀರು/.test(lower)) action = 'watering';
  else if (/grow|bloom|sprout|ಬೆಳೆ|ಅರಳಿ/.test(lower)) action = 'growing';
  else if (/fall|drop|fruit|mango|apple|ಬಿದ್ದ|ಹಣ್ಣು/.test(lower)) action = 'falling';
  else if (/\bsit\b|\bsat\b|\brest\b|\bresting\b|ಕುಳಿತ/.test(lower)) action = 'sitting';
  else if (/run|hop|ಓಡ/.test(lower)) action = 'running';
  else if (/walk|travel|return|fly|climb|ಹೋದ|ಬಂದ|ಮರಳಿ/.test(lower)) action = 'traveling';
  else if (/night|moon|ರಾತ್ರಿ/.test(lower)) action = 'nighttime';
  else if (/happy|won|celebrat|joy|smile|laugh|ಸಂತೋಷ|ಜಯ|ಕರಗಿ/.test(lower)) action = 'celebrating';

  const objects = [];
  if (/seed|ಬೀಜ/.test(lower)) objects.push('seed');
  if (/can|bucket|water/.test(lower)) objects.push('watering_can');
  if (/fruit|mango|apple|ಹಣ್ಣು/.test(lower)) objects.push('food');
  if (/pot|pitcher|ಹೂಜಿ/.test(lower)) objects.push('pot');
  if (/gold|coin|treasure|ಚಿನ್ನ/.test(lower)) objects.push('treasure');
  if (/book|scroll|ಪುಸ್ತಕ/.test(lower)) objects.push('book');
  if (/magic|star|crystal|ಮಾಂತ್ರಿಕ/.test(lower)) objects.push('magic');
  if (/boat|ದೋಣಿ/.test(lower)) objects.push('boat');

  return { actors: actors.slice(0, 2), location, objects: objects.slice(0, 2), action };
}

function drawCloud(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.arc(28, -8, 32, 0, Math.PI * 2);
  ctx.arc(58, 0, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAnimatedBackground(ctx, { location, action, artStyle, elapsed, localProgress, sceneIdx }) {
  const isNight = action === 'nighttime';

  const styleColors = {
    'Indian Folk Art': { sky1: '#FDE68A', sky2: '#FDBA74', hill1: '#B45309', hill2: '#7C2D12', ground: '#D97706' },
    Watercolor: { sky1: '#E0F2FE', sky2: '#FDE68A', hill1: '#86EFAC', hill2: '#15803D', ground: '#65A30D' },
    Cartoon: { sky1: '#7DD3FC', sky2: '#FEF08A', hill1: '#4ADE80', hill2: '#16A34A', ground: '#22C55E' },
    Storybook: { sky1: '#FFFBEB', sky2: '#FDE68A', hill1: '#D97706', hill2: '#78350F', ground: '#65A30D' },
  };
  const pal = styleColors[artStyle] || styleColors['Indian Folk Art'];

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 760);
  skyGrad.addColorStop(0, isNight ? '#1E1B4B' : pal.sky1);
  skyGrad.addColorStop(1, isNight ? '#4C1D95' : pal.sky2);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_W, 760);

  // Sun or Moon + twinkling stars
  const sunX = 140 + ((sceneIdx * 140) % 440);
  const sunY = 175 + ((sceneIdx * 22) % 60);
  if (isNight) {
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(sunX + 15, sunY - 9, 38, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 12; i++) {
      const sx = 60 + ((i * 97) % 600);
      const sy = 95 + ((i * 53) % 200);
      const r = 2 + Math.abs(Math.sin(elapsed * 3 + i)) * 2.5;
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    const pulse = 62 + Math.sin(elapsed * 2) * 5;
    ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();

    // Drifting clouds
    const c1 = ((elapsed * 24 + sceneIdx * 120) % 860) - 90;
    const c2 = ((elapsed * 16 + 380 + sceneIdx * 80) % 860) - 90;
    drawCloud(ctx, c1, 155, 1.0);
    drawCloud(ctx, c2, 225, 0.8);
  }

  // Rolling Hills
  ctx.fillStyle = pal.hill1;
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.quadraticCurveTo(180, 490, 360, 585);
  ctx.quadraticCurveTo(540, 660, 720, 540);
  ctx.lineTo(720, 760);
  ctx.lineTo(0, 760);
  ctx.fill();

  // Ground
  const groundGrad = ctx.createLinearGradient(0, 680, 0, 1020);
  groundGrad.addColorStop(0, pal.ground);
  groundGrad.addColorStop(1, '#451A03');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, 680, CANVAS_W, 350);

  // Location-specific animated elements
  if (location === 'garden') {
    // Soil bed
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.ellipse(470, 790, 165, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Growing magical plant/tree if action === 'growing' or 'falling'
    const growth = action === 'growing' ? Math.min(1, 0.25 + localProgress * 0.85) : 1;
    const sway = Math.sin(elapsed * 2.4) * 6;
    ctx.save();
    ctx.translate(520, 775);
    ctx.scale(growth, growth);
    // Trunk
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(-14, -180, 28, 180);
    // Canopy
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.arc(sway, -210, 72, 0, Math.PI * 2);
    ctx.arc(-48 + sway, -180, 52, 0, Math.PI * 2);
    ctx.arc(48 + sway, -180, 52, 0, Math.PI * 2);
    ctx.fill();

    // Flowers / Fruits
    const fruitColors = ['#EC4899', '#F59E0B', '#EF4444'];
    for (let i = 0; i < 3; i++) {
      const fx = -35 + i * 35 + sway;
      let fy = -195 + (i % 2) * 24;
      if (action === 'falling') {
        const drop = ((localProgress * 1.4 + i * 0.22) % 1);
        fy = -170 + drop * 165;
      }
      ctx.fillStyle = fruitColors[i];
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Fluttering butterfly
    const bx = 260 + Math.sin(elapsed * 1.6) * 140;
    const by = 520 + Math.cos(elapsed * 2.8) * 35;
    const wing = Math.abs(Math.sin(elapsed * 10)) * 12 + 4;
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.ellipse(bx - wing / 2, by, wing, 8, -0.3, 0, Math.PI * 2);
    ctx.ellipse(bx + wing / 2, by, wing, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (location === 'river') {
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(0, 720, CANVAS_W, 300);
    // Animated ripples
    ctx.strokeStyle = '#BAE6FD';
    ctx.lineWidth = 4;
    for (let r = 0; r < 4; r++) {
      const ry = 760 + r * 48;
      const rx = ((elapsed * 60 + r * 140) % 720) - 60;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 45, ry - 8, rx + 90, ry);
      ctx.stroke();
    }
  } else if (location === 'mountain') {
    ctx.fillStyle = '#57534E';
    ctx.beginPath();
    ctx.moveTo(0, 680);
    ctx.lineTo(220, 370);
    ctx.lineTo(440, 680);
    ctx.fill();
    ctx.fillStyle = '#44403C';
    ctx.beginPath();
    ctx.moveTo(260, 680);
    ctx.lineTo(500, 320);
    ctx.lineTo(720, 680);
    ctx.fill();
    // Drifting mist
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    const mx = ((elapsed * 18) % 800) - 100;
    ctx.fillRect(mx, 480, 260, 22);
  } else if (location === 'palace' || location === 'temple') {
    const xBase = sceneIdx % 2 === 0 ? 90 : 390;
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(xBase, 460, 220, 220);
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.moveTo(xBase - 12, 460);
    ctx.lineTo(xBase + 110, 340);
    ctx.lineTo(xBase + 232, 460);
    ctx.fill();
    ctx.fillStyle = '#4C1D95';
    ctx.fillRect(xBase + 80, 560, 60, 120);
    // Flickering flame
    const flame = 8 + Math.sin(elapsed * 12) * 3;
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(xBase + 110, 330, flame, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Village / Forest swaying tree
    const tx = sceneIdx % 2 === 0 ? 560 : 140;
    const sway = Math.sin(elapsed * 1.8) * 5;
    ctx.fillStyle = '#78350F';
    ctx.fillRect(tx - 14, 490, 28, 190);
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.arc(tx + sway, 465, 76, 0, Math.PI * 2);
    ctx.arc(tx - 46 + sway, 495, 50, 0, Math.PI * 2);
    ctx.arc(tx + 46 + sway, 495, 50, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAnimatedActor(ctx, actorId, { x, y, tunicColor, action, elapsed, isSpeakingNow, localProgress }) {
  ctx.save();

  // Motion offsets based on action
  let dx = 0;
  let dy = 0;
  const isMoving = action === 'traveling' || action === 'running';
  const isBlinking = elapsed % 3.2 > 3.05;
  const headNod = Math.sin(elapsed * 2.2) * 0.08;

  if (actorId === 'rabbit' && (isMoving || action === 'celebrating' || action === 'jumping')) {
    dy = -Math.abs(Math.sin(elapsed * 5.2)) * 38;
    if (action === 'running' || isMoving) dx = (localProgress - 0.5) * 90;
  } else if (actorId === 'bird' || actorId === 'dragon') {
    dy = Math.sin(elapsed * 3.5) * 22 - 80;
    dx = Math.sin(elapsed * 1.5) * 35;
  } else if (action === 'jumping') {
    // High parabolic jump / pounce
    dy = -Math.abs(Math.sin(localProgress * Math.PI * 2)) * 95;
    dx = (0.5 - localProgress) * 110;
  } else if (action === 'celebrating') {
    dy = -Math.abs(Math.sin(elapsed * 6)) * 24;
  } else if (action === 'sitting') {
    dy = 24;
  } else if (action === 'crying') {
    dx = Math.sin(elapsed * 18) * 2; // subtle sobbing tremble
  } else if (isMoving) {
    dy = -Math.abs(Math.sin(elapsed * 5)) * 8;
    dx = (localProgress - 0.5) * 95;
  } else if (action === 'planting' || action === 'watering') {
    dy = Math.sin(elapsed * 3) * 6;
  }

  ctx.translate(x + dx, y + dy);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 120 - dy * 0.5, 48, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  const mouthOpen = isSpeakingNow ? Math.abs(Math.sin(elapsed * 12)) * 6 + 2 : 0;
  const legSwing = isMoving ? Math.sin(elapsed * 8) * 16 : 0;

  if (actorId === 'rabbit') {
    // Hopping cartoon rabbit
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 4;

    // Ears (wiggling)
    const earTilt = Math.sin(elapsed * 4) * 0.12;
    ctx.save();
    ctx.translate(22, -26);
    ctx.rotate(earTilt);
    ctx.beginPath();
    ctx.ellipse(-10, -28, 10, 30, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(10, -28, 10, 30, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Body
    ctx.beginPath();
    ctx.ellipse(-6, 55, 42, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.arc(24, 14, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye & Nose
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(32, 8, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EC4899';
    ctx.beginPath();
    ctx.arc(48, 16, 4.5, 0, Math.PI * 2);
    ctx.fill();

    if (mouthOpen > 0) {
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.ellipse(38, 26, 5, mouthOpen, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (actorId === 'bird' || actorId === 'dragon') {
    const col = actorId === 'dragon' ? '#7C3AED' : '#2563EB';
    const wingY = Math.sin(elapsed * 10) * 28;
    ctx.fillStyle = col;
    ctx.strokeStyle = '#1E1B4B';
    ctx.lineWidth = 4;
    // Wing
    ctx.beginPath();
    ctx.moveTo(-10, 20);
    ctx.lineTo(-48, -15 + wingY);
    ctx.lineTo(15, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Body
    ctx.beginPath();
    ctx.ellipse(0, 32, 40, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Head
    ctx.beginPath();
    ctx.arc(34, 12, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(52, 8);
    ctx.lineTo(72, 14 + mouthOpen * 0.6);
    ctx.lineTo(52, 20);
    ctx.closePath();
    ctx.fill();
  } else if (actorId === 'fish') {
    const swimY = Math.sin(elapsed * 4) * 14;
    ctx.translate(0, 60 + swimY);
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#1E3A8A';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-45, 0);
    ctx.lineTo(-72, -22);
    ctx.lineTo(-72, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 48, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(24, -6, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (actorId === 'cow' || actorId === 'calf' || actorId === 'lion' || actorId === 'tiger' || actorId === 'fox' || actorId === 'deer' || actorId === 'elephant') {
    if (actorId === 'calf') {
      ctx.scale(0.62, 0.62);
      ctx.translate(0, 48);
    }
    const bodyCol =
      actorId === 'cow' || actorId === 'calf'
        ? '#FFFBEB'
        : actorId === 'lion'
          ? '#F59E0B'
          : actorId === 'elephant'
            ? '#94A3B8'
            : '#EA580C';
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 4;

    // Animated Tail
    const tailWag = Math.sin(elapsed * 6) * 14;
    ctx.beginPath();
    ctx.moveTo(-60, 42);
    ctx.quadraticCurveTo(-86, 30 + tailWag, -78, 68 + tailWag * 0.5);
    ctx.stroke();

    // 4-Leg Alternating Gait (or folded if sitting)
    const legH = action === 'sitting' ? 24 : 48;
    ctx.fillRect(-46 + legSwing * 0.5, 68, 15, legH);
    ctx.strokeRect(-46 + legSwing * 0.5, 68, 15, legH);
    ctx.fillRect(-20 - legSwing * 0.5, 68, 15, legH);
    ctx.strokeRect(-20 - legSwing * 0.5, 68, 15, legH);
    ctx.fillRect(18 + legSwing * 0.5, 68, 15, legH);
    ctx.strokeRect(18 + legSwing * 0.5, 68, 15, legH);
    ctx.fillRect(40 - legSwing * 0.5, 68, 15, legH);
    ctx.strokeRect(40 - legSwing * 0.5, 68, 15, legH);

    // Body
    ctx.beginPath();
    ctx.ellipse(0, 48, 64, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tiger stripes or Cow spots
    if (actorId === 'tiger') {
      ctx.strokeStyle = '#1E1B4B';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-22, 16); ctx.lineTo(-14, 46);
      ctx.moveTo(4, 14); ctx.lineTo(10, 46);
      ctx.moveTo(28, 18); ctx.lineTo(32, 46);
      ctx.stroke();
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 4;
    } else if (actorId === 'cow') {
      ctx.fillStyle = '#D97706';
      ctx.beginPath();
      ctx.arc(-18, 42, 14, 0, Math.PI * 2);
      ctx.arc(20, 52, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = bodyCol;
    }

    // Articulated Head (lowers when grazing, tilts when talking/crying)
    const headY = action === 'grazing' ? 58 + Math.sin(elapsed * 4) * 6 : 22;
    const headAngle = action === 'grazing' ? 0.35 : action === 'crying' ? 0.2 : headNod;
    ctx.save();
    ctx.translate(62, headY);
    ctx.rotate(headAngle);

    if (actorId === 'lion') {
      ctx.fillStyle = '#92400E';
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Horns for cow
    if (actorId === 'cow') {
      ctx.strokeStyle = '#92400E';
      ctx.beginPath();
      ctx.moveTo(-12, -22); ctx.quadraticCurveTo(-20, -38, -6, -34);
      ctx.moveTo(12, -22); ctx.quadraticCurveTo(20, -38, 6, -34);
      ctx.stroke();
      ctx.strokeStyle = '#451A03';
    }

    // Blinking Eye
    ctx.fillStyle = '#1E1B4B';
    if (isBlinking) {
      ctx.fillRect(4, -6, 10, 2.5);
    } else {
      ctx.beginPath();
      ctx.arc(8, -6, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crying Teardrops
    if (action === 'crying') {
      const tearDrop = (elapsed * 40) % 26;
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(10, 2 + tearDrop, 4.5, 0, Math.PI * 2);
      ctx.arc(2, 8 + ((tearDrop + 12) % 24), 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Talking / Grazing Mouth
    if (mouthOpen > 0) {
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.ellipse(16, 12, 6, mouthOpen * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else {
    // Expressive Cartoon Human (child, farmer, king, sage, adventurer, storyteller)
    const scale = actorId === 'child' ? 0.88 : 1;
    ctx.scale(scale, scale);

    // Legs
    ctx.fillStyle = '#5C3317';
    ctx.fillRect(-18 + legSwing * 0.4, 72, 14, 46);
    ctx.fillRect(6 - legSwing * 0.4, 72, 14, 46);

    // Tunic
    ctx.fillStyle = tunicColor;
    ctx.strokeStyle = '#1E1B4B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-28, 16);
    ctx.lineTo(28, 16);
    ctx.lineTo(34, 78);
    ctx.lineTo(-34, 78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Animated Arms
    const armWave = action === 'celebrating' ? -0.9 + Math.sin(elapsed * 8) * 0.3 : Math.sin(elapsed * 4) * 0.25;
    ctx.save();
    ctx.translate(28, 22);
    ctx.rotate(armWave);
    ctx.fillStyle = '#FDBA74';
    ctx.fillRect(0, 0, 14, 44);
    ctx.strokeRect(0, 0, 14, 44);
    ctx.restore();

    // Head
    ctx.fillStyle = '#FDBA74';
    ctx.beginPath();
    ctx.arc(0, -10, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair / Crown
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(0, -16, 26, Math.PI, 0);
    ctx.fill();
    if (actorId === 'king') {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(-20, -32);
      ctx.lineTo(-10, -54);
      ctx.lineTo(0, -40);
      ctx.lineTo(10, -54);
      ctx.lineTo(20, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Eyes & Talking Mouth
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(-9, -10, 3.5, 0, Math.PI * 2);
    ctx.arc(9, -10, 3.5, 0, Math.PI * 2);
    ctx.fill();

    if (mouthOpen > 0) {
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.ellipse(0, 4, 6, mouthOpen, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#7C2D12';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 1, 7, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }

  // Action-specific animated props (planting seeds / watering droplets)
  if (action === 'planting') {
    for (let s = 0; s < 3; s++) {
      const drop = (elapsed * 1.4 + s * 0.33) % 1;
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(62 + s * 14, 25 + drop * 85, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (action === 'watering') {
    // Tilted watering can + droplets
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(42, 8, 34, 24);
    for (let d = 0; d < 5; d++) {
      const drop = (elapsed * 2.2 + d * 0.2) % 1;
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(82 + d * 7, 24 + drop * 88, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (action === 'celebrating') {
    for (let p = 0; p < 5; p++) {
      const rise = (elapsed * 1.1 + p * 0.2) % 1;
      ctx.fillStyle = p % 2 === 0 ? '#FACC15' : '#F472B6';
      ctx.beginPath();
      ctx.arc(-50 + p * 26, -30 - rise * 70, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawAnimatedReelFrame(ctx, { story, elapsed, sceneDurations, isSpeakingNow }) {
  const scenes = story.scenes || [];
  const durations = sceneDurations && sceneDurations.length === scenes.length
    ? sceneDurations
    : scenes.map((sc) => Number(sc.duration) || 6);
  const scenesTotal = durations.reduce((sum, d) => sum + d, 0);
  const totalDuration = TITLE_DURATION + scenesTotal + MORAL_DURATION;

  ctx.fillStyle = '#3B1D5E';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // 1. Animated Title Screen
  if (elapsed < TITLE_DURATION) {
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    grad.addColorStop(0, '#3B1D5E');
    grad.addColorStop(1, '#5C3317');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Floating sparkles
    for (let i = 0; i < 8; i++) {
      const sx = 90 + ((i * 85) % 560);
      const sy = 220 + Math.sin(elapsed * 2 + i) * 35 + (i % 3) * 240;
      ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + Math.sin(elapsed * 4 + i) * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 10;
    ctx.strokeRect(28, 28, CANVAS_W - 56, CANVAS_H - 56);

    ctx.fillStyle = '#FDBA74';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KATHAREEL ANIMATED STORY', CANVAS_W / 2, 430);

    ctx.fillStyle = '#FFFBEB';
    ctx.font = 'bold 46px Georgia, serif';
    wrapCanvasText(ctx, story.title, 580).forEach((l, i) => {
      ctx.fillText(l, CANVAS_W / 2, 530 + i * 60);
    });

    ctx.fillStyle = '#FDE68A';
    ctx.font = '24px sans-serif';
    ctx.fillText(`${story.language} • ${story.category}`, CANVAS_W / 2, 740);
    return { phase: 'title', sceneIndex: -1, totalDuration };
  }

  // 2. Animated Scene Playback
  const sceneElapsed = elapsed - TITLE_DURATION;
  if (sceneElapsed < scenesTotal && scenes.length > 0) {
    let acc = 0;
    let activeIdx = 0;
    let localTime = 0;
    for (let i = 0; i < scenes.length; i++) {
      const d = durations[i];
      if (sceneElapsed < acc + d) {
        activeIdx = i;
        localTime = sceneElapsed - acc;
        break;
      }
      acc += d;
    }

    const scene = scenes[activeIdx];
    const dur = durations[activeIdx];
    const localProgress = Math.min(1, localTime / Math.max(0.1, dur));
    const spec = parseSceneSpec(scene);

    // Smooth slide/fade transition in first 0.45s
    const transAlpha = Math.min(1, localTime / 0.45);
    ctx.save();
    ctx.globalAlpha = transAlpha;

    drawAnimatedBackground(ctx, {
      location: spec.location,
      action: spec.action,
      artStyle: story.artStyle,
      elapsed,
      localProgress,
      sceneIdx: activeIdx,
    });

    const tunicChoices = ['#6D28D9', '#EA580C', '#0D9488', '#DB2777', '#2563EB'];
    const baseHash = hashString(story._id || story.title);
    const primaryTunic = tunicChoices[baseHash % tunicChoices.length];
    const secondaryTunic = tunicChoices[(baseHash + 2) % tunicChoices.length];

    const a1X = spec.actors.length > 1 ? 215 : 310;
    drawAnimatedActor(ctx, spec.actors[0], {
      x: a1X,
      y: 710,
      tunicColor: primaryTunic,
      action: spec.action,
      elapsed,
      isSpeakingNow,
      localProgress,
    });

    if (spec.actors[1]) {
      drawAnimatedActor(ctx, spec.actors[1], {
        x: 495,
        y: 715,
        tunicColor: secondaryTunic,
        action: spec.action,
        elapsed,
        isSpeakingNow,
        localProgress,
      });
    }

    ctx.restore();

    // Top Header Bar
    ctx.fillStyle = 'rgba(59, 29, 94, 0.88)';
    ctx.fillRect(0, 0, CANVAS_W, 78);
    ctx.fillStyle = '#FEF3C7';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Scene ${activeIdx + 1} of ${scenes.length} • ${scene.title}`, 28, 48);

    // Progress Bar
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, 72, CANVAS_W, 6);
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(0, 72, CANVAS_W * (elapsed / totalDuration), 6);

    // Bottom Subtitle Card with Word-by-Word Highlighting
    ctx.fillStyle = 'rgba(30, 17, 51, 0.94)';
    ctx.fillRect(0, 1020, CANVAS_W, 260);
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(0, 1020, CANVAS_W, 4);

    const subText = scene.subtitle || scene.narration || '';
    ctx.font = 'bold 28px "Noto Sans Kannada", sans-serif';
    const subLines = wrapCanvasText(ctx, subText, 640).slice(0, 4);
    const allWords = subText.trim().split(/\s+/).filter(Boolean);
    const activeWordIdx = Math.min(
      allWords.length - 1,
      Math.floor(localProgress * allWords.length)
    );

    let wordCursor = 0;
    subLines.forEach((line, lineIdx) => {
      const lineWords = line.split(/\s+/).filter(Boolean);
      const totalLineW = ctx.measureText(line).width;
      let cursorX = CANVAS_W / 2 - totalLineW / 2;
      const yPos = 1085 + lineIdx * 42;
      ctx.textAlign = 'left';

      lineWords.forEach((w) => {
        const isCurrent = wordCursor === activeWordIdx;
        ctx.fillStyle = isCurrent ? '#FACC15' : '#FFFBEB';
        ctx.fillText(w, cursorX, yPos);
        cursorX += ctx.measureText(w + ' ').width;
        wordCursor += 1;
      });
    });

    return { phase: 'scene', sceneIndex: activeIdx, totalDuration };
  }

  // 3. Final Moral Screen
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, '#5C3317');
  grad.addColorStop(1, '#3B1D5E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 10;
  ctx.strokeRect(28, 28, CANVAS_W - 56, CANVAS_H - 56);

  ctx.fillStyle = '#FDBA74';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MORAL OF THE STORY', CANVAS_W / 2, 470);

  ctx.fillStyle = '#FFFBEB';
  ctx.font = 'bold 36px "Noto Sans Kannada", Georgia, serif';
  wrapCanvasText(
    ctx,
    story.moral || 'Truth, kindness, and wisdom always triumph.',
    580
  ).forEach((l, i) => {
    ctx.fillText(l, CANVAS_W / 2, 560 + i * 52);
  });

  ctx.fillStyle = '#FDE68A';
  ctx.font = '22px sans-serif';
  ctx.fillText('Created with KathaReel', CANVAS_W / 2, 920);

  return { phase: 'moral', sceneIndex: -1, totalDuration };
}

/**
 * Gentle pentatonic folk background music synthesizer using Web Audio API.
 * Can be routed to speakers (audioCtx.destination) or MediaStreamAudioDestinationNode.
 */
export function startFolkBackgroundMusic(audioCtx, targetNode, initialVolume = 0.18) {
  const masterGain = audioCtx.createGain();
  masterGain.gain.value = initialVolume;
  masterGain.connect(targetNode);

  // Warm Indian pentatonic scale frequencies (C4, D4, E4, G4, A4, C5)
  const notes = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0];
  let step = 0;
  let stopped = false;

  const scheduleNote = () => {
    if (stopped) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(notes[step % notes.length], now);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.35, now + 0.08);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    osc.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now);
    osc.stop(now + 0.7);
    step += 1;
  };

  scheduleNote();
  const timer = setInterval(scheduleNote, 650);

  return {
    setVolume(v) {
      masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, v)), audioCtx.currentTime, 0.05);
    },
    stop() {
      stopped = true;
      clearInterval(timer);
      try {
        masterGain.disconnect();
      } catch {
        // ignore
      }
    },
  };
}
