"use client";

import { useEffect, useRef } from "react";

interface GeoWatermarkCanvasProps {
  osCode: string;
  lat: number;
  lon: number;
  capturedAtUtc: string;
  evidenceSha256: string;
}

export function GeoWatermarkCanvas({
  osCode,
  lat,
  lon,
  capturedAtUtc,
  evidenceSha256,
}: GeoWatermarkCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#1F1926";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#342A42";
    ctx.lineWidth = 1;
    for (let x = 24; x < canvas.width; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    ctx.fillStyle = "#64BAAA";
    ctx.font = "bold 12px monospace";
    ctx.fillText(`POP_T_122 EVIDÊNCIA CAMPO • ${osCode}`, 12, 26);

    ctx.fillStyle = "#F8FAFC";
    ctx.font = "11px monospace";
    ctx.fillText(`GPS: ${lat.toFixed(4)}, ${lon.toFixed(4)} (Manaus PIM)`, 12, 54);
    ctx.fillText(`UTC: ${capturedAtUtc}`, 12, 76);

    ctx.fillStyle = "#C4B5FD";
    ctx.fillText(`SHA-256: ${evidenceSha256 ? `${evidenceSha256.slice(0, 32)}...` : "Aguardando registro"}`, 12, 102);
  }, [osCode, lat, lon, capturedAtUtc, evidenceSha256]);

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={120}
      role="img"
      aria-label={`Carimbo georreferenciado sintético para ordem de serviço ${osCode}`}
      className="w-full max-w-sm rounded-xl border border-[#8F7AA8]"
    />
  );
}
