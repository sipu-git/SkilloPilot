import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PDFParse } from "pdf-parse";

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
  const parser = new PDFParse({ data: new Uint8Array(await blob.arrayBuffer()) });
  let pageDocuments: Document[];

  try {
    const result = await parser.getText();
    pageDocuments = result.pages.map((page) => new Document({
      pageContent: page.text,
      metadata: { loc: { pageNumber: page.num } },
    }));
  } finally {
    await parser.destroy();
  }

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
