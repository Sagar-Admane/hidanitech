import express from "express"
import { createWorker } from "tesseract.js";
import { getDetailedTextForm } from "./AI Helper/aiHelper";
import fs from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";
import { compareCandidates } from "./Utility/scoreSystem";
import { transformData } from "./Utility/transfromingData";
import {google} from "googleapis"
import path from "path";
import axios from "axios";


const app = express()

app.use(express.json());

let results;

const KEYFILE = path.join(__dirname, "assets/service-account.json")
const SCOPES = ['https://www.googleapis.com/auth/drive.readonly'];


const auth = new google.auth.GoogleAuth({
  keyFile: KEYFILE,
  scopes: SCOPES,
});

const drive = google.drive({ version: 'v3', auth });

interface DriveImage {
  id: string;
  name: string;
  mimeType: string;
}


async function listImages(folderId: string): Promise<DriveImage[]> {
  const res = await drive.files.list({
    q: `'${folderId}' in parents and mimeType contains 'image/'`,
    fields: 'files(id, name, mimeType)',
  });

  return res.data.files as DriveImage[];
}


let imageText : any;
let resumeText : any;

async function parseImageFromDrive(fileId: string) {
  const worker = await createWorker('eng');

  // 1. Get the file as a stream directly from the Google Drive client
  const response = await drive.files.get(
    { fileId: fileId, alt: 'media' },
    { responseType: 'arraybuffer' }
  );

  // 2. Perform OCR
  const buffer = Buffer.from(response.data as ArrayBuffer);
  const { data: { text } } = await worker.recognize(buffer);
  
  await worker.terminate();
  return text;
}


async function readOrUpdateResults(newData : any){
    
    const RESULT_FILE = path.join(__dirname+"/results.json");
    
    let existingData : any[] = [];
    if(fs.existsSync(RESULT_FILE)){
        const fileContent = fs.readFileSync(RESULT_FILE, 'utf-8');
        try {
            if (fileContent.trim()) {
                existingData = JSON.parse(fileContent);
            }
        } catch (error) {
            existingData = [];
            console.log("eroor in parsing data")
        }
    }

    existingData.push(newData);

    fs.writeFileSync(
        RESULT_FILE,
        JSON.stringify(existingData, null, 2),
        "utf-8"
    );
}


app.get("/parse-resume", async (req, res) => {
    const buffer = fs.readFileSync("src/assets/Lokesh Satpute - Resume.pdf");
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = undefined;

    const loadingTask = pdfjsLib.getDocument({
        data : new Uint8Array(buffer)
    })

    const pdf = await loadingTask.promise;

    let fullText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();

      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(" ");

      fullText += pageText + "\n";
    }

    const response : string = await getDetailedTextForm(fullText);

    const formattedText = JSON.parse(response);
    resumeText = formattedText;

    res.json({
      pages: pdf.numPages,
      response : formattedText
    });

});


async function compare(){
    const formattedResume = transformData(resumeText);
    const formattedApplication = transformData(imageText);
    const response = compareCandidates(formattedResume, formattedApplication);
    return response;
}

app.get("/images", async (req, res) => {
  try {
    const folderId = '1s555svgyDoBHgaEJDapyCfGmXg9ff0dr';
    const files = await listImages(folderId);
    
    results = [];

    for (const file of files) {
      console.log(`Processing: ${file.id}`);
      const text = await parseImageFromDrive(file.id);
      // Clean or format the text using your AI helper
      const detailedText = await getDetailedTextForm(text);
      const formattedText = JSON.parse(detailedText);
      imageText = formattedText;

      const score = await compare();
      console.log(score);

      
      const arr = results.push({
          fileName: file.name,
          data: JSON.parse(detailedText),
          score : score
        });

        console.log(arr)

        readOrUpdateResults({
          fileName: file.name,
          data: JSON.parse(detailedText),
          score : score
        });
    }

    res.json(results);
  } catch (error) {
    console.error("Batch processing failed", error);
    res.status(500).send("Extraction failed");
  }
});

app.listen(3214, () => {
    console.log("Server started on port 3214");
})