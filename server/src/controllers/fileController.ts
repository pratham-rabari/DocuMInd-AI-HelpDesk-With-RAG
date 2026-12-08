import { response, type Request, type Response } from "express";
import { loadPdf } from "../rag_pipeline/loaders/pdfLoader.js";
import { TextSplitter } from "../rag_pipeline/chunking/fixChunks.js";
import {
  addChunksToChroma,
  vectorStore,
} from "../rag_pipeline/vectorDB/chroma.js";
import { getEmbeddingForQuery } from "../rag_pipeline/embadding/gemini.js";
import { generateAnswer } from "../rag_pipeline/llmApiCall/gemini.js";
import pool from "../db.js";

interface FileUploadRequest extends Request {
  file?: Express.Multer.File;
}

export const addFilesToChroma = async (req: FileUploadRequest, res: Response,) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No File uploaded" });
    }

    const filePath = req.file.path;
    const fileName =
      typeof req.body.fileName === "string" && req.body.fileName.trim()
        ? req.body.fileName.trim()
        : req.file.originalname;

    await pool.query(
      `insert into documents(documentName,documentSize) values ($1, $2)`
    , [fileName, (req.file.size / (1024)).toFixed(2)]);

    const loadedDocument = await loadPdf(filePath);
    const chunks = await TextSplitter(loadedDocument, fileName);

    await addChunksToChroma(chunks);


    return res.status(200).json({ response: "File processed and added to Chroma Successfully" });
  } catch (error) {
    console.log("error",error);
    return res
      .status(500)
      .json({ message: "Error occurred while processing file" });
  }
};
