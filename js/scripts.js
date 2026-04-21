document.addEventListener("DOMContentLoaded", async () => {
  console.log("MAPA INICIANDO");

  const center = [25.542307571519647, -103.52331101444149];
  const zoom = 16;

  const dialog = document.querySelector(".popup");
  const buttonCancel = document.querySelector(".button-cancel");
  const buttonSave = document.querySelector(".button-save");

  const inputlatitude = document.querySelector(".input-latitude");
  const inputlongitude = document.querySelector(".input-longitude");
  const placeName = document.querySelector(".place-name");
  const type = document.querySelector(".pokemon-type");

  const map = L.map("map").setView(center, zoom);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
  }).addTo(map);

  // FIX Bootstrap
  setTimeout(() => {
    map.invalidateSize();
  }, 500);

  // ================= ICONOS POR TIPO =================
  const typeIcons = {
    Fire: L.icon({
      iconUrl: "assets/img/icons/fire.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Water: L.icon({
      iconUrl: "assets/img/icons/water.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Grass: L.icon({
      iconUrl: "assets/img/icons/grass.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Electric: L.icon({
      iconUrl: "assets/img/icons/electric.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Normal: L.icon({
      iconUrl: "assets/img/icons/normal.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Ice: L.icon({
      iconUrl: "assets/img/icons/ice.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Fighting: L.icon({
      iconUrl: "assets/img/icons/fight.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Poison: L.icon({
      iconUrl: "assets/img/icons/poison.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Ground: L.icon({
      iconUrl: "assets/img/icons/ground.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Flying: L.icon({
      iconUrl: "assets/img/icons/fly.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Psychic: L.icon({
      iconUrl: "assets/img/icons/psy.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Bug: L.icon({
      iconUrl: "assets/img/icons/bug.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Rock: L.icon({
      iconUrl: "assets/img/icons/rock.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Ghost: L.icon({
      iconUrl: "assets/img/icons/ghost.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Dragon: L.icon({
      iconUrl: "assets/img/icons/dragon.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Dark: L.icon({
      iconUrl: "assets/img/icons/dark.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Steel: L.icon({
      iconUrl: "assets/img/icons/steel.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
    Fairy: L.icon({
      iconUrl: "assets/img/icons/fairy.png",
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    }),
  };

  const defaultIcon = typeIcons["Normal"];

  // ================= SUPABASE =================
  const supaBaseUrl = "https://evynykyflnjvraufjwpa.supabase.co";
  const supaBaseKey = "sb_publishable__hHeYmd8VPzKOhd7zZiEfA_tz5F2G_i";

  const supabaseClient = window.supabase.createClient(supaBaseUrl, supaBaseKey);

  const savedMarkersLayer = L.layerGroup().addTo(map);

  async function loadMarkers() {
    savedMarkersLayer.clearLayers();

    const { data, error } = await supabaseClient
      .from("Coordinates")
      .select("*");

    if (error) {
      console.log("ERROR CARGANDO:", error);
      return;
    }

    data.forEach((element) => {
      const selectedIcon = typeIcons[element.type] || defaultIcon;

      L.marker([element.lat, element.lng], { icon: selectedIcon })
        .addTo(savedMarkersLayer)
        .bindPopup(
          `Nombre: ${element.placename}<br>
           Tipo: ${element.type}<br>
           Lat: ${Number(element.lat).toFixed(6)}<br>
           Lng: ${Number(element.lng).toFixed(6)}`,
        )
        .bindTooltip(element.placename, {
          permanent: true,
          direction: "top",
          offset: [0, -20],
        });
    });
  }

  loadMarkers();

  // ================= BOTONES DEL MODAL =================
  buttonCancel.addEventListener("click", () => dialog.close());

  buttonSave.addEventListener("click", async () => {
    const lat = Number(inputlatitude.value);
    const lng = Number(inputlongitude.value);
    const pln = placeName.value;
    const selectedType = type.value;

    if (!pln) {
      alert("Pon el nombre del Pokémon");
      return;
    }

    const { error } = await supabaseClient.from("Coordinates").insert([
      {
        lat,
        lng,
        placename: pln,
        type: selectedType,
      },
    ]);

    if (error) {
      alert(error.message);
      return;
    }

    dialog.close();
    placeName.value = "";

    loadMarkers();
  });

  // ================= CLICK EN MAPA =================
  map.on("click", (e) => {
    inputlatitude.value = e.latlng.lat;
    inputlongitude.value = e.latlng.lng;
    dialog.showModal();
  });
});
