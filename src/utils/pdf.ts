import { jsPDF } from 'jspdf';
import type { MallUnit } from '../types';

/**
 * Generates a simple branded PDF unit sheet for a unit.
 * Demo only — placeholder data, no real pricing.
 */
export function generateUnitPdf(unit: MallUnit): void {
  const doc = new jsPDF();

  // ---- Header band ----
  doc.setFillColor(10, 10, 10);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(212, 175, 55);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('ONCE MALL', 20, 18);
  doc.setFontSize(9);
  doc.setTextColor(180, 180, 180);
  doc.setFont('helvetica', 'normal');
  doc.text('Interactive Demo — Unit Information Sheet', 20, 25);

  // ---- Unit code + status badge ----
  doc.setTextColor(20, 20, 20);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(`Unit ${unit.code}`, 20, 45);

  const statusColor: Record<string, [number, number, number]> = {
    available: [34, 139, 87],
    reserved: [212, 160, 23],
    sold: [180, 60, 60],
  };
  const [r, g, b] = statusColor[unit.status] ?? [120, 120, 120];
  doc.setFillColor(r, g, b);
  doc.roundedRect(160, 38, 30, 9, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text(unit.status.toUpperCase(), 175, 44, { align: 'center' });

  // ---- Specs ----
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');

  const rows: Array<[string, string]> = [
    ['Floor', unit.floorId.replace(/^\w/, (c) => c.toUpperCase())],
    ['Type', unit.type],
    ['Area', `${unit.area} sqm`],
    ['Frontage', unit.frontage],
    ['Orientation', unit.orientation],
    ['Price (EGP)', Number(unit.price).toLocaleString()],
    ['Payment Plan', unit.paymentPlan],
    ['Suggested Activity', unit.suggestedActivity.join(', ')],
  ];

  let y = 60;
  rows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(120, 120, 120);
    doc.text(label, 20, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(40, 40, 40);
    doc.text(String(value), 80, y);
    y += 9;
  });

  // ---- Description ----
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(120, 120, 120);
  doc.text('Description', 20, y + 4);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  const lines = doc.splitTextToSize(unit.description, 170);
  doc.text(lines, 20, y + 12);

  // ---- Disclaimer footer ----
  const footerY = 285;
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.5);
  doc.line(20, footerY - 6, 190, footerY - 6);
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(
    '* Demo data for preview only. Not for commercial use. Prices and availability are placeholders.',
    20,
    footerY,
  );

  doc.save(`${unit.code}_unit_sheet.pdf`);
}
