import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export async function createSampleFloorplanPdf(): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Page 1: Conference Room 101
  const page1 = pdfDoc.addPage([792, 612]); // Landscape Letter
  const dark = rgb(0.12, 0.15, 0.2);
  const muted = rgb(0.45, 0.5, 0.58);
  const light = rgb(0.92, 0.94, 0.96);

  // Title block
  page1.drawRectangle({ x: 36, y: 36, width: 720, height: 540, borderColor: dark, borderWidth: 1.5 });
  page1.drawText('AV FLOORPLAN — LEVEL 1 (CONF ROOM 101 & HUDDLE 102)', {
    x: 50,
    y: 552,
    size: 11,
    font: boldFont,
    color: dark,
  });
  page1.drawText('REF WALL: 24 FT (SOUTH WALL) | SCALE: CALIBRATE BEFORE MEASURING', {
    x: 50,
    y: 536,
    size: 8.5,
    font,
    color: muted,
  });

  // Main Conference Room 101 (width 432pt = 24ft @ 18pt/ft, height 288pt = 16ft)
  page1.drawRectangle({ x: 90, y: 150, width: 432, height: 288, borderColor: dark, borderWidth: 3 });
  page1.drawText('CONFERENCE ROOM 101', { x: 245, y: 416, size: 10, font: boldFont, color: dark });

  // Conference Table
  page1.drawRectangle({
    x: 200,
    y: 254,
    width: 210,
    height: 80,
    color: light,
    borderColor: muted,
    borderWidth: 1.2,
  });
  page1.drawText('CONFERENCE TABLE', { x: 255, y: 290, size: 8, font, color: muted });

  // Credenza on East wall
  page1.drawRectangle({
    x: 492,
    y: 230,
    width: 24,
    height: 128,
    color: light,
    borderColor: muted,
    borderWidth: 1,
  });

  // 24' reference dimension line at bottom
  page1.drawLine({ start: { x: 90, y: 128 }, end: { x: 522, y: 128 }, thickness: 1, color: muted });
  page1.drawLine({ start: { x: 90, y: 122 }, end: { x: 90, y: 134 }, thickness: 1, color: muted });
  page1.drawLine({ start: { x: 522, y: 122 }, end: { x: 522, y: 134 }, thickness: 1, color: muted });
  page1.drawText("24'-0\" (CALIBRATION REF)", { x: 250, y: 114, size: 8.5, font: boldFont, color: muted });

  // Huddle Room 102 adjacent
  page1.drawRectangle({ x: 522, y: 150, width: 190, height: 288, borderColor: dark, borderWidth: 3 });
  page1.drawText('HUDDLE 102', { x: 585, y: 416, size: 10, font: boldFont, color: dark });
  page1.drawRectangle({
    x: 575,
    y: 255,
    width: 85,
    height: 75,
    color: light,
    borderColor: muted,
    borderWidth: 1,
  });

  // Page 2: AV IDF / Rack Room
  const page2 = pdfDoc.addPage([792, 612]);
  page2.drawRectangle({ x: 36, y: 36, width: 720, height: 540, borderColor: dark, borderWidth: 1.5 });
  page2.drawText('AV FLOORPLAN — LEVEL 1 (MDF / AV RACK ROOM 105)', {
    x: 50,
    y: 552,
    size: 11,
    font: boldFont,
    color: dark,
  });
  page2.drawRectangle({ x: 180, y: 160, width: 420, height: 300, borderColor: dark, borderWidth: 3 });
  page2.drawText('AV EQUIPMENT / MDF ROOM 105', { x: 310, y: 438, size: 10, font: boldFont, color: dark });

  return pdfDoc.save();
}
