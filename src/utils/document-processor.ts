import mammoth from 'mammoth';
import JSZip from 'jszip';

export interface ExtractedContent {
  text: string;
  images: ExtractedImage[];
  html: string;
}

export interface ExtractedImage {
  data: ArrayBuffer;
  contentType: string;
  fileName: string;
}

/**
 * Extracts text and images from a Word document (.docx)
 */
export async function extractDocxContent(file: File): Promise<ExtractedContent> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    
    // Extract text and HTML using mammoth
    const result = await mammoth.convertToHtml({ arrayBuffer });
    const textResult = await mammoth.extractRawText({ arrayBuffer });
    
    // Extract images from the .docx (which is actually a zip file)
    const images = await extractImagesFromDocx(arrayBuffer);
    
    return {
      text: textResult.value,
      html: result.value,
      images
    };
  } catch (error) {
    console.error('Error extracting docx content:', error);
    throw new Error(`Failed to extract content from document: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Extracts all images from a .docx file
 */
async function extractImagesFromDocx(arrayBuffer: ArrayBuffer): Promise<ExtractedImage[]> {
  const images: ExtractedImage[] = [];
  
  try {
    const zip = await JSZip.loadAsync(arrayBuffer);
    const mediaFolder = zip.folder('word/media');
    
    if (!mediaFolder) {
      return images;
    }
    
    // Iterate through all files in the media folder
    const imagePromises: Promise<void>[] = [];
    
    mediaFolder.forEach((relativePath, file) => {
      // Only process image files
      if (file.name.match(/\.(png|jpg|jpeg|gif|bmp|tiff)$/i)) {
        imagePromises.push(
          file.async('arraybuffer').then((data) => {
            const contentType = getContentType(file.name);
            images.push({
              data,
              contentType,
              fileName: relativePath
            });
          })
        );
      }
    });
    
    await Promise.all(imagePromises);
    
    return images;
  } catch (error) {
    console.error('Error extracting images from docx:', error);
    return images;
  }
}

/**
 * Gets the MIME type based on file extension
 */
function getContentType(fileName: string): string {
  const ext = fileName.toLowerCase().split('.').pop();
  const mimeTypes: Record<string, string> = {
    'png': 'image/png',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'gif': 'image/gif',
    'bmp': 'image/bmp',
    'tiff': 'image/tiff'
  };
  
  return mimeTypes[ext || ''] || 'image/png';
}

/**
 * Converts an ArrayBuffer to a base64 data URL
 */
export function arrayBufferToDataUrl(buffer: ArrayBuffer, contentType: string): string {
  const base64 = btoa(
    new Uint8Array(buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
  );
  return `data:${contentType};base64,${base64}`;
}

