import { PRIZES } from "../constants/prizes";

interface CanvasWheelConfig {
  canvas: HTMLCanvasElement;
  rotation: number;
  scale?: number;
}

export function drawWheelSegment(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  color: string,
) {
  const startRad = (startAngle * Math.PI) / 180;
  const endRad = (endAngle * Math.PI) / 180;
  const midAngle = (startRad + endRad) / 2;

  const gradient = ctx.createLinearGradient(
    centerX + Math.cos(midAngle) * radius * 0.3,
    centerY + Math.sin(midAngle) * radius * 0.3,
    centerX + Math.cos(midAngle) * radius * 0.9,
    centerY + Math.sin(midAngle) * radius * 0.9
  );
  gradient.addColorStop(0, adjustBrightness(color, 20));
  gradient.addColorStop(0.5, color);
  gradient.addColorStop(1, adjustBrightness(color, -30));

  ctx.beginPath();
  ctx.moveTo(centerX, centerY);
  ctx.arc(centerX, centerY, radius, startRad, endRad);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawWheelText(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  startAngle: number,
  endAngle: number,
  _emoji: string,
  label: string
) {
  const startRad = (startAngle * Math.PI) / 180;
  const endRad = (endAngle * Math.PI) / 180;
  const midAngle = (startRad + endRad) / 2;

  const numSegments = PRIZES.length;
  const segmentAngle = endAngle - startAngle;

  // Posicionar o texto mais longe do centro (arco mais largo) para fatias estreitas
  const textRadius = numSegments > 12 ? radius * 0.68 : radius * 0.55;
  const x = centerX + Math.cos(midAngle) * textRadius;
  const y = centerY + Math.sin(midAngle) * textRadius;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(midAngle);

  // Tamanho da fonte
  let fontSize: number;
  let lineHeight: number;
  
  if (numSegments <= 8) {
    fontSize = 17;
    lineHeight = 20;
  } else if (numSegments <= 10) {
    fontSize = 15;
    lineHeight = 18;
  } else if (numSegments <= 12) {
    fontSize = 13;
    lineHeight = 16;
  } else if (numSegments <= 14) {
    fontSize = 11;
    lineHeight = 14;
  } else {
    fontSize = 10;
    lineHeight = 12;
  }

  ctx.font = `bold ${fontSize}px 'Inter', 'Arial', system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Calcular a largura máxima disponível no arco (usando o raio onde o texto está)
  const maxTextWidth = 2 * Math.PI * textRadius * (segmentAngle / 360) * 0.88;

  // --- Quebra de texto inteligente ---
  let lines: string[];
  
  // Sempre quebrar em múltiplas linhas para 15 segmentos
  if (numSegments > 12 || label.length > 8) {
    const words = label.split(" ");
    
    // Calcular quantos caracteres cabem por linha
    const avgCharWidth = ctx.measureText("a").width || fontSize * 0.55;
    const maxCharsPerLine = Math.max(1, Math.floor(maxTextWidth / avgCharWidth) - 1);
    
    // Construir linhas respeitando palavras e o limite de caracteres
    lines = [];
    let currentLine = "";
    
    for (const word of words) {
      const testLine = currentLine ? currentLine + " " + word : word;
      if (testLine.length <= maxCharsPerLine || currentLine === "") {
        currentLine = testLine;
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);

    // Se ainda houver linhas muito largas, quebrar por caractere
    const resolvedLines: string[] = [];
    for (const line of lines) {
      if (ctx.measureText(line).width > maxTextWidth) {
        // Forçar quebra por caractere
        let i = 0;
        while (i < line.length) {
          let end = i + maxCharsPerLine;
          // Tentar não quebrar no meio de um emoji (2 chars)
          if (end < line.length && line.charCodeAt(end) > 0xffff) end++;
          resolvedLines.push(line.slice(i, end));
          i = end;
        }
      } else {
        resolvedLines.push(line);
      }
    }
    lines = resolvedLines;
  } else {
    lines = [label];
  }

  // Reduzir fonte se ainda assim não couber
  let finalFontSize = fontSize;
  for (const line of lines) {
    if (ctx.measureText(line).width > maxTextWidth) {
      finalFontSize = Math.max(7, fontSize - 1);
      break;
    }
  }
  if (finalFontSize !== fontSize) {
    ctx.font = `bold ${finalFontSize}px 'Inter', 'Arial', system-ui, sans-serif`;
  }

  const totalHeight = lines.length * lineHeight;
  const startY = -(totalHeight / 2) + lineHeight / 2;

  // Desenhar cada linha com contorno preto
  lines.forEach((line, i) => {
    const lineY = startY + i * lineHeight;
    
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(0, 0, 0, 0.9)";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.miterLimit = 2;
    ctx.strokeText(line, 0, lineY + 1);

    ctx.fillStyle = "#ffffff";
    ctx.fillText(line, 0, lineY + 1);
  });

  ctx.restore();
}

export function drawWheelCenter(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  innerRadius: number
) {
  const gradient = ctx.createRadialGradient(
    centerX, centerY, 0,
    centerX, centerY, innerRadius
  );
  gradient.addColorStop(0, "#fff7cc");
  gradient.addColorStop(0.4, "#ffed4e");
  gradient.addColorStop(0.8, "#ffc107");
  gradient.addColorStop(1, "#ff9800");

  ctx.beginPath();
  ctx.arc(centerX, centerY, innerRadius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 215, 0, 0.6)";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(centerX, centerY, innerRadius - 8, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawPointer(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  size: number = 36
) {
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.6)";
  ctx.shadowBlur = 16;

  const grad = ctx.createLinearGradient(centerX - size / 2, centerY, centerX + size / 2, centerY);
  grad.addColorStop(0, "#ffaa00");
  grad.addColorStop(0.5, "#ffd700");
  grad.addColorStop(1, "#ffaa00");

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY + size);
  ctx.lineTo(centerX - size / 2, centerY - size / 3);
  ctx.lineTo(centerX - size / 4, centerY - size / 3);
  ctx.lineTo(centerX - size / 4, centerY - size);
  ctx.lineTo(centerX + size / 4, centerY - size);
  ctx.lineTo(centerX + size / 4, centerY - size / 3);
  ctx.lineTo(centerX + size / 2, centerY - size / 3);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY + size - 4);
  ctx.lineTo(centerX - size / 3, centerY - size / 3);
  ctx.lineTo(centerX - size / 5, centerY - size / 3);
  ctx.lineTo(centerX - size / 5, centerY - size + 4);
  ctx.lineTo(centerX + size / 5, centerY - size + 4);
  ctx.lineTo(centerX + size / 5, centerY - size / 3);
  ctx.lineTo(centerX + size / 3, centerY - size / 3);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(centerX, centerY - size + 4, size * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd700";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

export function renderWheelRing(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number
) {
  ctx.save();
  const ringWidth = 8;
  const outerR = radius + ringWidth;

  ctx.shadowColor = "rgba(0, 168, 255, 0.6)";
  ctx.shadowBlur = 20;

  ctx.beginPath();
  ctx.arc(centerX, centerY, outerR, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0, 212, 255, 0.5)";
  ctx.lineWidth = ringWidth;
  ctx.stroke();

  ctx.shadowBlur = 0;

  ctx.beginPath();
  ctx.arc(centerX, centerY, outerR + 4, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0, 168, 255, 0.2)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

export function renderWheel(config: CanvasWheelConfig) {
  const { canvas, rotation, scale = 1 } = config;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = window.devicePixelRatio || 1;
  const width = canvas.width / dpr;
  const height = canvas.height / dpr;
  const centerX = width / 2;
  const centerY = height / 2;
  const outerRadius = Math.min(width, height) * 0.4 * scale;
  const innerRadius = outerRadius * 0.23;

  ctx.clearRect(0, 0, width, height);

  renderWheelRing(ctx, centerX, centerY, outerRadius);

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.translate(-centerX, -centerY);

  const segmentAngle = 360 / PRIZES.length;

  PRIZES.forEach((prize, index) => {
    const startAngle = index * segmentAngle;
    const endAngle = (index + 1) * segmentAngle;

    drawWheelSegment(ctx, centerX, centerY, outerRadius, startAngle, endAngle, prize.color);
    drawWheelText(
      ctx,
      centerX,
      centerY,
      outerRadius,
      startAngle,
      endAngle,
      prize.emoji,
      prize.label
    );
  });

  drawWheelCenter(ctx, centerX, centerY, innerRadius);

  ctx.restore();

  drawPointer(ctx, centerX, centerY - outerRadius - 24);
}

function adjustBrightness(color: string, percent: number): string {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000ff) + amt));
  return (
    "#" +
    (0x1000000 + (R < 16 ? 0 : 1) * R * 0x10000 + (G < 16 ? 0 : 1) * G * 0x100 + (B < 16 ? 0 : 1) * B)
      .toString(16)
      .slice(1)
  );
}