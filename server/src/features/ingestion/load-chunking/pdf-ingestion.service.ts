import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

export interface IngestedResumeChunk {
  chunkIndex: number;
  pageNumber: number | null;
  content: string;
}

export interface IngestedResume {
  extractedText: string;
  pageCount: number;
  chunks: IngestedResumeChunk[];
}

function getPageNumber(metadata: Record<string, unknown>): number | null {
  const location = metadata.loc;
  if (typeof location !== "object" || location === null || !("pageNumber" in location)) {
    return null;
  }

  const pageNumber = location.pageNumber;
  return typeof pageNumber === "number" && Number.isInteger(pageNumber) ? pageNumber : null;
}

export async function loadAndChunkResume(blob: Blob): Promise<IngestedResume> {
  const loader = new PDFLoader(blob, { splitPages: true });
  const pageDocuments = await loader.load();
  const readablePages = pageDocuments.filter((document) => document.pageContent.trim().length > 0);

  if (readablePages.length === 0) {
    throw new Error("No selectable text was found in this PDF. Scanned PDFs need OCR.");
  }

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 150,
  });
  const chunkDocuments = await splitter.splitDocuments(readablePages);

  if (chunkDocuments.length === 0) {
    throw new Error("The PDF did not produce any text chunks.");
  }

  return {
    extractedText: readablePages.map((document) => document.pageContent).join("\n\n"),
    pageCount: readablePages.length,
    chunks: chunkDocuments.map((document, chunkIndex) => ({
      chunkIndex,
      pageNumber: getPageNumber(document.metadata),
      content: document.pageContent,
    })),
  };
}
