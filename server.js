import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { AtpAgent } from "@atproto/api";
import multer from "multer";
import fs from "fs";

dotenv.config();

const app = express();
app.use(bodyParser.json());
app.use(express.static("."));

// Création uploads si inexistant
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

// Configuration Multer
const upload = multer({ dest: "uploads/" });

// Chargement des posts prog
let scheduled = [];
if (fs.existsSync("scheduled.json")) {
  scheduled = JSON.parse(fs.readFileSync("scheduled.json", "utf8"));
}

function save() {
  fs.writeFileSync("scheduled.json", JSON.stringify(scheduled, null, 2));
}

// Connexion BS
const agent = new AtpAgent({ service: "https://bsky.social" });

async function login() {
  await agent.login({
    identifier: process.env.BSKY_USERNAME,
    password: process.env.BSKY_PASSWORD,
  });
  console.log("Connecté à BS");
}
await login();

// Démarrage auto des posts programmés
for (const job of scheduled) {
  const delay = job.timestamp - Date.now();
  if (delay > 0) setTimeout(() => sendPost(job), delay);
}

async function sendPost(job) {
  try {
    let blob = null;
    if (job.image) {
      const imgBuffer = fs.readFileSync(job.image);
      const uploaded = await agent.api.com.atproto.repo.uploadBlob(imgBuffer, {
        encoding: "image/jpeg",
      });
      blob = uploaded.data.blob;
    }

    await agent.api.app.bsky.feed.post.create(
      { repo: agent.session.did },
      {
        text: job.text,
        createdAt: new Date().toISOString(),
        embed: blob
          ? {
              $type: "app.bsky.embed.images",
              images: [{ image: blob, alt: job.alt || "" }],
            }
          : undefined,
      }
    );

    console.log("Post publié :", job.id);
    scheduled = scheduled.filter((p) => p.id !== job.id);
    save();
  } catch (err) {
    console.error("Erreur d'envoi :", err);
  }
}

// Endpoint upload image
app.post("/upload", upload.single("image"), (req, res) => {
  res.json({ path: req.file.path });
});

// Endpoint planification post
app.post("/schedule", (req, res) => {
  const { text, timestamp, alt, image } = req.body;

  if (!text || !timestamp || isNaN(timestamp)) {
    return res.status(400).json({ error: "Post invalide" });
  }

  const id = Date.now().toString();
  const job = { id, text, timestamp, alt, image };
  scheduled.push(job);
  save();

  const delay = timestamp - Date.now();
  if (delay > 0) setTimeout(() => sendPost(job), delay);

  res.json({ status: "Programmé", id });
});

// Endpoint liste des posts programmés
app.get("/list", (req, res) => {
  res.json(scheduled);
});

// Endpoint modification ou suppression post
app.post("/edit", (req, res) => {
  const { id, text, timestamp, alt, image, remove } = req.body;
  const index = scheduled.findIndex((p) => p.id === id);
  if (index === -1) return res.status(404).json({ error: "Not found" });

  if (remove) {
    scheduled.splice(index, 1);
    save();
    return res.json({ status: "Supprimé" });
  }

  scheduled[index] = { id, text, timestamp, alt, image };
  save();
  res.json({ status: "Modifié" });
});

// Lancement serveur
app.listen(3000, () => console.log("sert le café sur http://localhost:3000"));
