import type { Request, Response } from "express";
import pool from "../db.js";

export const checkDbConnection = async (req: Request, res: Response) => {
  try {
    await pool.query("SELECT 1");
    return res.status(200).json({ message: "Database connection successful" });
  } catch (error: any) {
    console.log("Database connection check failed:", error);
    return res.status(500).json({ message: "Database connection failed" });
  }
};

export const getDocuments = async (req: Request, res: Response) => {
  try {
    const result = await pool.query("SELECT * FROM documents");
    return res.status(200).json(result.rows);
  } catch (error: any) {
    console.log("Error fetching documents:", error);
    return res.status(500).json({ message: "Error fetching documents" });
  }
};

export const addUnansweredQuery = async (req: Request, res: Response) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ message: "Query is required" });
  }
  try {
    await pool.query("INSERT INTO unanswered_queries (query) VALUES ($1)", [query]);
    return res.status(200).json({ message: "Query added successfully" });
  } catch (error: any) {
    console.log("Error adding unanswered query:", error);
    return res.status(500).json({ message: "Error adding unanswered query" });
  }
};


export const getUnansweredQueries = async (req: Request, res: Response) => {
  try {
    const result = await pool.query("SELECT * FROM unanswered_queries");
    return res.status(200).json(result.rows);
  } catch (error: any) {
    console.log("Error fetching unanswered queries:", error);
    return res.status(500).json({ message: "Error fetching unanswered queries" });
  }
};