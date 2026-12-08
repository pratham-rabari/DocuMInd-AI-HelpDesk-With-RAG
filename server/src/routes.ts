import express from "express";
import { addFilesToChroma } from "./controllers/fileController.js";
import { userQueryController } from "./controllers/userQueryController.js";
import { getPdfById } from "./controllers/pdfController.js";
import {upload} from "./multer.js"
import { checkDbConnection,getDocuments,addUnansweredQuery, getUnansweredQueries } from "./controllers/dbController.js";


const router = express.Router();

router.post("/add-file",upload.single("file"),addFilesToChroma);
router.post("/send_query", userQueryController);
router.get("/pdf/:pdfId", getPdfById);
router.get("/check-db", checkDbConnection);
router.get("/documents", getDocuments);
router.post("/unanswered-query", addUnansweredQuery);
router.get("/unanswered-queries", getUnansweredQueries);

export default router;