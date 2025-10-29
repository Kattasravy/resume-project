import * as pdfParse from "pdf-parse";

export async function parsePDFToText(pdfBuffer) {
  try {
    const data = await pdfParse(pdfBuffer);
    return data.text;
  } catch (error) {
    throw new Error("Failed to parse PDF: " + error.message);
  }
}
