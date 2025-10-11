// import { createWorker, Worker } from 'tesseract.js';
// import { ExtractedImage, arrayBufferToDataUrl } from './document-processor';

// export interface OCRResult {
//   text: string;
//   confidence: number;
//   fileName: string;
// }

// /**
//  * Performs OCR on all extracted images
//  */
// export async function performOCROnImages(
//   images: ExtractedImage[],
//   onProgress?: (current: number, total: number) => void
// ): Promise<OCRResult[]> {
//   if (images.length === 0) {
//     return [];
//   }

//   const results: OCRResult[] = [];
//   let worker: Worker | null = null;

//   try {
//     // Initialize Tesseract worker
//     worker = await createWorker('eng', 1, {
//       logger: (m) => {
//         if (m.status === 'recognizing text') {
//           // Optional: log progress
//           console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
//         }
//       }
//     });

//     // Process each image
//     for (let i = 0; i < images.length; i++) {
//       const image = images[i];
      
//       // Update progress
//       if (onProgress) {
//         onProgress(i + 1, images.length);
//       }

//       try {
//         // Convert ArrayBuffer to data URL for Tesseract
//         const imageDataUrl = arrayBufferToDataUrl(image.data, image.contentType);
        
//         // Perform OCR
//         const { data } = await worker.recognize(imageDataUrl);
        
//         results.push({
//           text: data.text.trim(),
//           confidence: data.confidence,
//           fileName: image.fileName
//         });
        
//         console.log(`OCR completed for ${image.fileName}: ${data.confidence.toFixed(2)}% confidence`);
//       } catch (error) {
//         console.error(`Error performing OCR on ${image.fileName}:`, error);
//         results.push({
//           text: '',
//           confidence: 0,
//           fileName: image.fileName
//         });
//       }
//     }

//     return results;
//   } catch (error) {
//     console.error('Error initializing OCR:', error);
//     throw new Error(`OCR processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
//   } finally {
//     // Cleanup worker
//     if (worker) {
//       await worker.terminate();
//     }
//   }
// }

// /**
//  * Combines OCR results with extracted text
//  */
// export function combineTextAndOCR(documentText: string, ocrResults: OCRResult[]): string {
//   const ocrText = ocrResults
//     .filter(result => result.confidence > 50) // Only use results with >50% confidence
//     .map(result => result.text)
//     .join('\n\n');
  
//   return `${documentText}\n\n--- Text from Images ---\n\n${ocrText}`;
// }

