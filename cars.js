// كل عربيات المتجر: [الاسم, السعر, الشكل, لون الجسم, لون الزينة, توهج]
const CARS = [
  ['البرعم', 0, 'sedan', '#e63946', '#ffffff'],
  ['الليمونة', 100, 'mini', '#ffd60a', '#333333'],
  ['الموجة', 200, 'sedan', '#0096c7', '#caf0f8'],
  ['النعناعة', 300, 'mini', '#2ec4b6', '#ffffff'],
  ['التاكسي', 450, 'taxi', '#ffbe0b', '#111111'],
  ['البرتقالة', 600, 'sport', '#fb5607', '#222222'],
  ['الجبلية', 800, 'suv', '#386641', '#a7c957'],
  ['الوردة', 1000, 'mini', '#ff70a6', '#ffffff'],
  ['الشرطة', 1300, 'police', '#f1f1f1', '#14213d'],
  ['الإسعاف', 1600, 'ambulance', '#ffffff', '#e63946'],
  ['المطافي', 1900, 'truck', '#d00000', '#ffd60a'],
  ['الكلاسيك', 2200, 'retro', '#9d0208', '#f4e3b2'],
  ['البنفسجية', 2600, 'sport', '#7b2cbf', '#e0aaff'],
  ['وحش الرمل', 3000, 'suv', '#bc6c25', '#fefae0'],
  ['النقل', 3500, 'truck', '#1d4ed8', '#93c5fd'],
  ['الأتوبيس', 4000, 'bus', '#f77f00', '#fcbf49'],
  ['القرش', 4500, 'sport', '#457b9d', '#f1faee'],
  ['الزمردة', 5000, 'retro', '#047857', '#ecfdf5'],
  ['البرق', 6000, 'sport', '#111111', '#ffea00'],
  ['النمر', 7000, 'muscle', '#ff8800', '#111111'],
  ['العاصفة', 8000, 'muscle', '#023e8a', '#ffffff'],
  ['الشبح', 9000, 'muscle', '#212529', '#adb5bd'],
  ['الصاروخ', 10000, 'formula', '#e5383b', '#ffffff'],
  ['السهم', 11500, 'formula', '#00b4d8', '#03045e'],
  ['الدبابير', 13000, 'formula', '#ffd000', '#000000'],
  ['الصقر', 15000, 'super', '#d90429', '#2b2d42', '#ff4d6d'],
  ['الفهد', 17000, 'super', '#38b000', '#081c15', '#70e000'],
  ['الياقوت', 19000, 'super', '#3a0ca3', '#4cc9f0', '#4361ee'],
  ['اللؤلؤة', 21000, 'super', '#f8f9fa', '#ff006e', '#ffffff'],
  ['البركان', 24000, 'muscle', '#370617', '#ff4800', '#ff4800'],
  ['الثلجية', 27000, 'super', '#ade8f4', '#0077b6', '#90e0ef'],
  ['نيون وردي', 30000, 'future', '#240046', '#ff00d4', '#ff00d4'],
  ['نيون أزرق', 33000, 'future', '#03071e', '#00f5ff', '#00f5ff'],
  ['نيون أخضر', 36000, 'future', '#081c15', '#39ff14', '#39ff14'],
  ['المجرة', 40000, 'future', '#10002b', '#c77dff', '#9d4edd'],
  ['الشمس', 45000, 'formula', '#ff9500', '#ffff3f', '#ffd000'],
  ['الماسة', 50000, 'super', '#caf0f8', '#7209b7', '#4cc9f0'],
  ['الألماظ الأسود', 60000, 'future', '#000000', '#ffffff', '#ffffff'],
  ['الذهبية', 75000, 'super', '#ffbf00', '#fff3b0', '#ffd700'],
  ['أسطورة JoX', 100000, 'future', '#ff006e', '#ffd60a', '#ffd60a'],
].map(([name, price, type, color, trim, glow], id) => ({ id, name, price, type, color, trim, glow }));

// أبعاد كل شكل: [العرض, الطول, استدارة المقدمة]
const SHAPES = {
  mini: [46, 74, 20], sedan: [48, 90, 16], taxi: [48, 90, 16], police: [48, 92, 16],
  sport: [50, 92, 24], super: [54, 94, 26], muscle: [54, 98, 10], retro: [48, 92, 24],
  suv: [54, 94, 10], truck: [54, 108, 8], ambulance: [54, 102, 10], bus: [54, 116, 12],
  formula: [34, 100, 17], future: [52, 98, 26],
};

function box(c, x, y, w, h, r, fill) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

// بترسم العربية ومركزها عند (x, y)
function drawCar(c, car, x, y, scale = 1) {
  const [w, h, r] = SHAPES[car.type];
  const l = -w / 2, t = -h / 2;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);

  if (car.glow) { c.shadowColor = car.glow; c.shadowBlur = 22; }
  else { c.shadowColor = '#0008'; c.shadowBlur = 8; c.shadowOffsetY = 5; }

  // العجل
  const wide = car.type === 'formula' ? 13 : 8;
  const out = car.type === 'formula' ? 11 : 4;
  for (const wy of [t + 12, t + h - 32]) {
    box(c, l - out, wy, wide, 21, 3, '#151515');
    box(c, -l + out - wide, wy, wide, 21, 3, '#151515');
  }

  // الجسم
  box(c, l, t, w, h, r, car.color);
  c.shadowColor = 'transparent';
  const shine = c.createLinearGradient(l, 0, -l, 0);
  shine.addColorStop(0, '#0005');
  shine.addColorStop(0.35, '#fff5');
  shine.addColorStop(1, '#0004');
  box(c, l, t, w, h, r, shine);

  const type = car.type;
  if (['sport', 'muscle', 'super'].includes(type)) {
    box(c, -9, t + 3, 6, h - 6, 2, car.trim);
    box(c, 3, t + 3, 6, h - 6, 2, car.trim);
  }

  if (type === 'truck' || type === 'ambulance' || type === 'bus') {
    box(c, l + 5, t + 12, w - 10, 17, 5, '#14213d'); // الزجاج
    box(c, l + 3, t + 34, w - 6, h - 42, 5, car.trim === '#e63946' ? '#f1f1f1' : car.trim);
    if (type === 'ambulance') {
      box(c, -5, 2, 10, 30, 1, '#e63946');
      box(c, -15, 12, 30, 10, 1, '#e63946');
    } else {
      for (let i = t + 44; i < t + h - 16; i += 16) box(c, l + 8, i, w - 16, 7, 2, car.color);
    }
  } else if (type === 'formula') {
    box(c, l - 11, t - 2, w + 22, 9, 3, car.trim);
    box(c, l - 9, -t - 12, w + 18, 12, 3, car.trim);
    box(c, -8, -10, 16, 30, 8, '#14213d');
    c.fillStyle = car.trim;
    c.beginPath(); c.arc(0, 6, 7, 0, 7); c.fill();
  } else {
    box(c, l + 6, t + h * 0.27, w - 12, h * 0.19, 7, '#14213d');   // الزجاج الأمامي
    box(c, l + 7, t + h * 0.45, w - 14, h * 0.25, 5, type === 'retro' ? car.trim : car.color);
    box(c, l + 7, t + h * 0.70, w - 14, h * 0.12, 5, '#14213d');   // الزجاج الخلفي
    box(c, l + 9, t + h * 0.29, 7, h * 0.13, 3, '#ffffff55');
  }

  if (type === 'taxi') box(c, -11, -2, 22, 11, 3, car.trim);
  if (type === 'police') {
    const on = Math.floor(Date.now() / 200) % 2;
    box(c, -14, 0, 14, 9, 2, on ? '#ff1f1f' : '#700');
    box(c, 0, 0, 14, 9, 2, on ? '#003' : '#2b6bff');
  }
  if (type === 'future') {
    box(c, l + 3, t + 14, 4, h - 28, 2, car.trim);
    box(c, -l - 7, t + 14, 4, h - 28, 2, car.trim);
    box(c, l + 4, -t - 9, w - 8, 5, 2, car.trim);
  }
  if (type === 'super' || type === 'muscle') box(c, l - 2, -t - 11, w + 4, 7, 3, car.trim);
  if (type === 'suv') box(c, l + 11, t + h * 0.49, w - 22, h * 0.17, 3, car.trim);

  // الأنوار
  if (type !== 'formula') {
    box(c, l + 6, t + 3, 10, 5, 2, '#fffbd1');
    box(c, -l - 16, t + 3, 10, 5, 2, '#fffbd1');
    box(c, l + 5, -t - 5, 10, 4, 2, '#ff2222');
    box(c, -l - 15, -t - 5, 10, 4, 2, '#ff2222');
  }
  c.restore();
}
