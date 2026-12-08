import { response, type Request, type Response } from "express";
import { loadPdf } from "../rag_pipeline/loaders/pdfLoader.js";
import { TextSplitter } from "../rag_pipeline/chunking/fixChunks.js";
import {
  addChunksToChroma,
  vectorStore,
} from "../rag_pipeline/vectorDB/chroma.js";
import { getEmbeddingForQuery } from "../rag_pipeline/embadding/gemini.js";
import { generateAnswer } from "../rag_pipeline/llmApiCall/gemini.js";

interface FileUploadRequest extends Request {
  file?: Express.Multer.File;
  fileName?: string;
}

export const userQueryController = async (
  req: FileUploadRequest,
  res: Response,
) => {
  try {
      if (!req.body.query) return res.status(400).json({ message: "No query Provided"})
    
      const query = req.body.query;
      const queryEmbedding = await getEmbeddingForQuery(query);
      const results = await vectorStore.similaritySearchVectorWithScore(
        queryEmbedding,
        3,
      );

      // append index to each chunk
      const context = results
        .map(([doc], index) => {
          return `Index_${index + 1}:\nContent: ${doc.pageContent}`;
        })
        .join("\n\n");

      const generatedAnswer = await generateAnswer(query, context);

      // get citation id of chunks from which llm genrated answer
      const uniqueCitationIds = new Set(generatedAnswer.citationIds);

      // citation chunks
      const citedChunks = results.flatMap(([doc], index) => {
        const chunkId = `Index_${index + 1}`;
        return uniqueCitationIds.has(chunkId)
          ? [{
            chunkId,
            content: doc.pageContent,
            metadata: doc.metadata,
          }]
          : [];
      });

      const response = {
        answer: generatedAnswer.answer,
        citationIds: Array.from(uniqueCitationIds),
        citations: citedChunks,
      };

      return res.status(200).json({ response });
    
    // return res.status(200).json({response: "File processed and added to Chroma Successfully"});
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error occurred while processing file" });
  }
};
