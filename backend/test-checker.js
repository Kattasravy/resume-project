import express from 'express';
import * as pdfParse from 'pdf-parse';
import fs from 'fs';
import path from 'path';

console.log('Testing PDF parsing...');
const testPdfPath = path.join(process.cwd(), 'test.pdf');
if (fs.existsSync(testPdfPath)) {
  const buffer = fs.readFileSync(testPdfPath);
  pdfParse(buffer).then(data => {
    console.log('PDF parsed successfully, text length:', data.text.length);
    console.log('Sample text:', data.text.substring(0, 100));
  }).catch(e => console.log('PDF parse error:', e.message));
} else {
  console.log('No test.pdf found');
}
