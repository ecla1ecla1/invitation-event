const express = require("express");
const fs = require("fs");
const app = express();

app.use(express.json());
app.use(express.static("public"));

const DATA_FILE = "data.json";

function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE));
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}


// ===== FORMULAIRE =====
app.post("/submit", (req, res) => {
  const data = readData();
  const { nom, status, personnes, message } = req.body;

  const guest = data.find(
    d => d.nom.trim().toLowerCase() === nom.trim().toLowerCase()
  );

  if (!guest) {
    return res.status(400).json({ error: "Nom non trouvé dans la liste" });
  }

  if (guest.status && guest.status !== "indecis") {
    return res.status(400).json({ error: "Réponse déjà enregistrée" });
  }

  guest.status = status;
  guest.personnes = personnes;
  guest.message = message;

  saveData(data);
  res.json({ success: true });
});


// ===== ADMIN LECTURE =====
app.get("/admin", (req, res) => {
  res.json(readData());
});


// ===== AJOUT =====
app.post("/add", (req, res) => {
  const data = readData();
  const { nom } = req.body;

  if (!nom || nom.trim() === "") {
    return res.status(400).json({ error: "Nom vide" });
  }

  const exists = data.find(
    d => d.nom.trim().toLowerCase() === nom.trim().toLowerCase()
  );

  if (exists) {
    return res.status(400).json({ error: "Déjà existant" });
  }

  data.push({
    nom: nom.trim(),
    status: "",
    personnes: "",
    message: ""
  });

  saveData(data);
  res.json({ success: true });
});


// ===== MODIFIER =====
app.post("/update", (req, res) => {
  const data = readData();
  const { nom, status, personnes, message } = req.body;

  const guest = data.find(
    d => d.nom.trim().toLowerCase() === nom.trim().toLowerCase()
  );

  if (!guest) {
    return res.status(404).json({ error: "Invité introuvable" });
  }

  guest.status = status;
  guest.personnes = personnes;
  guest.message = message;

  saveData(data);
  res.json({ success: true });
});


// ===== SUPPRIMER =====
app.post("/delete", (req, res) => {
  let data = readData();
  const { nom } = req.body;

  const initialLength = data.length;

  data = data.filter(
    d => d.nom.trim().toLowerCase() !== nom.trim().toLowerCase()
  );

  if (data.length === initialLength) {
    return res.status(404).json({ error: "Introuvable" });
  }

  saveData(data);
  res.json({ success: true });
});


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Serveur lancé");
});