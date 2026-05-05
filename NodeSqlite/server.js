const express = require("express");
const fs = require("fs");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = path.join(__dirname, "data");
const dbPath = path.join(dataDir, "artists.db");

fs.mkdirSync(dataDir, { recursive: true });

const db = new sqlite3.Database(dbPath);

// Creem la taula i ens assegurem que hi hagi dades inicials.
// CONFIGURACIÓ BBDD
db.serialize(() => {
  // Habilitar la comprovació de claus foranes necessària perquè funcioni ON DELETE CASCADE.
  // Aquesta ordre ha d'estar abans de qualsevol operació amb claus foranes.
  db.run("PRAGMA foreign_keys = ON;");
  db.run(`
    CREATE TABLE IF NOT EXISTS artists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )
  `);
// Creem la taula 'albums' amb una relació de FK cap a 'artists'.
// Quan s'elimini un artista (ON DELETE CASCADE), tots els seus àlbums associats s'eliminaran automàticament.
  db.run(`
  CREATE TABLE IF NOT EXISTS albums (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    artist_id INTEGER NOT NULL,
    FOREIGN KEY (artist_id) REFERENCES artists(id) ON DELETE CASCADE
  )
  `);

// Creem la taula 'songs' amb una relació de FK cap a 'albums'.
// Quan s'elimini un àlbum (ON DELETE CASCADE), totes les seves cançons associades s'eliminaran automàticament.
  db.run(`
  CREATE TABLE IF NOT EXISTS songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    album_id INTEGER NOT NULL,
    FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
  )
  `);

  db.get("SELECT id FROM artists WHERE name = ?", ["Txarango"], (error, row) => {
    if (error) {
      console.log("Error comprovant dades inicials:", error.message);
      return;
    }

    if (!row) {
      db.run("INSERT INTO artists (name) VALUES (?)", ["Txarango"]);
    }
  });

  db.get("SELECT id FROM artists WHERE name = ?", ["Oques Grasses"], (error, row) => {
    if (error) {
      console.log("Error comprovant dades inicials:", error.message);
      return;
    }

    if (!row) {
      db.run("INSERT INTO artists (name) VALUES (?)", ["Oques Grasses"]);
    }
  });
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// --- RUTES API (CONTROL DE PETICIONS) ---

// Artistes: afegir
app.post("/api/AddArtist",  (req, res) => {
  const name = req.body.data;
  db.run("INSERT INTO artists (name) VALUES (?)", [name], (error) => {
    if (error) {
      res.status(500).type("text").send(`Error: ${error.message}`);
      return;
    }
    res.status(201).type("text").send(`Artista desat: ${name}`);
  });
});

// Artistes: modificar
app.post("/api/ModifyArtist", (req, res) => {
    const { id, name } = req.body;
    db.run("UPDATE artists SET name = ? WHERE id = ?", [name, id], (err) => {
        if (err) return res.status(500).send(`Error: ${err.message}`);
        res.send(`Artista modificat: ${name}`);
    });
});
// Artistes: eliminar
app.post("/api/DeleteArtist", (req, res) => {
    const { id } = req.body;
    db.run("DELETE FROM artists WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).send(`Error: ${err.message}`);
        res.send(`Artista eliminat: ID ${id}`);
    });
});
// Artistes: consultar
app.post("/api/artists",  (req, res) => {
  const table = req.body.data;
  db.all(`SELECT * FROM ${table} ORDER BY id DESC`, (err, rows) => {
    if (err){
      return res.status(500).json({ error: err.message });
    }
    console.log(rows);
    res.json({ result: rows });
  });
});

//Afegir àlbums
app.post("/api/AddAlbum", (req, res) => {
    const { artist_id, name } = req.body;
    db.run("INSERT INTO albums (artist_id, name) VALUES (?, ?)", [artist_id, name], (err) => {
        if (err) return res.status(500).send(`Error: ${err.message}`);
        res.status(201).send(`Àlbum desat: ${name}`);
    });
});
//Eliminar àlbums
app.post("/api/DeleteAlbum", (req, res) => {
    const { id } = req.body;
    db.run("DELETE FROM albums WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).send(`Error: ${err.message}`);
        res.send(`Àlbum eliminat: ID ${id}`);
    });
});
//Consultar àlbums generic vs id artista???
app.post("/api/AllAlbums", (req, res) => {
  db.all("SELECT * FROM albums ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ result: rows });
  });
});

//Canço: afegir
app.post("/api/AddSong", (req, res) => {
    const { album_id, name } = req.body;
    db.run("INSERT INTO songs (album_id, name) VALUES (?, ?)", [album_id, name], (err) => {
        if (err) return res.status(500).send(`Error: ${err.message}`);
        res.status(201).send(`Cançó desada: ${name}`);
    });
});
//Canço: eliminar
app.post("/api/DeleteSong", (req, res) => {
    const { id } = req.body;
    db.run("DELETE FROM songs WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).send(`Error: ${err.message}`);
        res.send(`Cançó eliminada: ID ${id}`);
    });
});
//Canço:consultar???
app.post("/api/songs", (req, res) => {
    const table = req.body.data;
    // Atenció: Aquí normalment validaríem 'table' per evitar injecció SQL
    db.all(`SELECT * FROM songs ORDER BY id DESC`, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ result: rows });
    });
});
// INICI DEL SERVIDOR
app.listen(PORT, () => {
  console.log(`Servidor a http://localhost:${PORT}`);
  console.log(`Base de dades SQLite: ${dbPath}`);
});
