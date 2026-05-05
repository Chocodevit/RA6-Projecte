const form = document.getElementById("artist-form");
const loadButton = document.getElementById("load-btn");
const artistOutput = document.getElementById("artist-output");


const artistNameInput = document.getElementById("artist-name");

form.addEventListener("submit", async (event) => {
  event.preventDefault();//per defecte recarregaria la pagina així que evitem això.

  const name = artistNameInput.value.trim();
  if (!name) return;

  const res = await fetch("/api/AddArtist", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ data: name })
  });

  const message = await res.text();
  artistOutput.textContent = message;
  if (res.ok) form.reset();
});

loadButton.addEventListener("click", async () => {

  let  text = "text a enviar en aquest cas la taula";
  text = "artists";
  // Fem una petició HTTP al servidor (Express)
  // fetch() envia una request al backend
  const res = await fetch("/api/artists", {
    // Tipus de petició
    // POST = enviem dades al servidor
    method: "POST",
    // Capçaleres HTTP
    // Indiquem que estem enviant dades en format JSON
    headers: {
      "Content-Type": "application/json"
    },

    // Cos de la petició (les dades que enviem)
    // Convertim l’objecte JS a text JSON
    body: JSON.stringify({ data: text })
  });

  // El servidor respon amb JSON
  const json = await res.json();
  // Mostrem el resultat a la textarea de sortida
  artistOutput.textContent = JSON.stringify(json.result, null, 2);

});

// --- REFERÈNCIES ALS FORMULARIS I BOTONS ---
const formulariModificarArtista = document.getElementById("artist-modify-form");
const formulariEsborrarArtista = document.getElementById("artist-delete-form");

const formulariNouAlbum = document.getElementById("album-form");
const formulariEsborrarAlbum = document.getElementById("del-album-id"); // ID de l'input/form d'esborrar
const botoCarregarAlbums = document.getElementById("load-albums-btn");
const pantallaSortidaAlbums = document.getElementById("album-output");

const formulariNovaCanço = document.getElementById("song-form");
const botoCarregarCançons = document.getElementById("load-songs-btn");
const pantallaSortidaCançons = document.getElementById("song-output");

// --- FUNCIÓ PER ACTUALITZAR ELS MENÚS DESPLEGABLES ---
async function actualitzarLlistesDesplegables() {
    // 1. Obtenir Artistes
    const respostaArtistes = await fetch("/api/artists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: "artists" })
    });
    const dadesArtistes = await respostaArtistes.json();

    const selectorsArtistes = [
        document.getElementById("album-artist-select"),
        document.getElementById("song-artist-select")
    ];

    selectorsArtistes.forEach(selector => {
        if (!selector) return;
        selector.innerHTML = '<option value="">-- Selecciona Artista --</option>';
        if (dadesArtistes.result) {
            dadesArtistes.result.forEach(artista => {
                selector.innerHTML += `<option value="${artista.id}">${artista.name} (ID: ${artista.id})</option>`;
            });
        }
    });

    // 2. Obtenir Àlbums
    const respostaAlbums = await fetch("/api/artists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: "albums" })
    });
    const dadesAlbums = await respostaAlbums.json();

    const selectorAlbums = document.getElementById("song-album-select");
    if (selectorAlbums) {
        selectorAlbums.innerHTML = '<option value="">-- Selecciona Àlbum --</option>';
        if (dadesAlbums.result) {
            dadesAlbums.result.forEach(album => {
                selectorAlbums.innerHTML += `<option value="${album.id}">${album.name} (ID: ${album.id})</option>`;
            });
        }
    }
}

// Inicialitzem els desplegables en obrir la pàgina
actualitzarLlistesDesplegables();

// --- LÒGICA D'ARTISTES (MODIFICAR I ESBORRAR) ---
formulariModificarArtista.addEventListener("submit", async (esdeveniment) => {
    esdeveniment.preventDefault();
    const idArtista = document.getElementById("mod-artist-id").value;
    const nouNom = document.getElementById("mod-artist-name").value;
    
    const resposta = await fetch("/api/ModifyArtist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: idArtista, name: nouNom })
    });
    
    artistOutput.textContent = await resposta.text();
    if (resposta.ok) actualitzarLlistesDesplegables();
});

formulariEsborrarArtista.addEventListener("submit", async (esdeveniment) => {
    esdeveniment.preventDefault();
    const idArtista = document.getElementById("del-artist-id").value;
    
    const resposta = await fetch("/api/DeleteArtist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: idArtista })
    });
    
    artistOutput.textContent = await resposta.text();
    if (resposta.ok) actualitzarLlistesDesplegables();
});

// --- LÒGICA D'ÀLBUMS ---
formulariNouAlbum.addEventListener("submit", async (esdeveniment) => {
    esdeveniment.preventDefault();
    const idArtistaTriat = document.getElementById("album-artist-select").value;
    const nomAlbum = document.getElementById("album-name").value;
    
    const resposta = await fetch("/api/AddAlbum", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artist_id: idArtistaTriat, name: nomAlbum })
    });
    
    pantallaSortidaAlbums.textContent = await resposta.text();
    if (resposta.ok) {
        formulariNouAlbum.reset();
        actualitzarLlistesDesplegables();
    }
});

botoCarregarAlbums.addEventListener("click", async () => {
    const resposta = await fetch("/api/artists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: "albums" })
    });
    const dades = await resposta.json();
    pantallaSortidaAlbums.textContent = JSON.stringify(dades.result, null, 2);
});

// --- LÒGICA DE CANÇONS ---
formulariNovaCanço.addEventListener("submit", async (esdeveniment) => {
    esdeveniment.preventDefault();
    const idAlbumTriat = document.getElementById("song-album-select").value;
    const nomCanço = document.getElementById("song-name").value;
    
    const resposta = await fetch("/api/AddSong", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ album_id: idAlbumTriat, name: nomCanço })
    });
    
    pantallaSortidaCançons.textContent = await resposta.text();
    if (resposta.ok) formulariNovaCanço.reset();
});

botoCarregarCançons.addEventListener("click", async () => {
    const resposta = await fetch("/api/artists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: "songs" })
    });
    const dades = await resposta.json();
    pantallaSortidaCançons.textContent = JSON.stringify(dades.result, null, 2);
});