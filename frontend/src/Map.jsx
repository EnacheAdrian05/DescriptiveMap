import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import "./App.css";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_API_TOKEN;

const INITIAL_CENTER = [0, 0];

function initMap(container) {
  return new mapboxgl.Map({
    container,
    style: "mapbox://styles/mapbox/streets-v11",
    center: INITIAL_CENTER,
    zoom: 15,
  });
}

async function fetchCenterCoordinates(searchQuery) {
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
    searchQuery
  )}.json?access_token=${mapboxgl.accessToken}`;

  const res = await fetch(url);
  const json = await res.json();

  if (json.features?.length > 0) {
    return json.features[0].center;
  }
  throw new Error("No coordinates found");
}

function getPOIData(map) {
  if (!map.getLayer("poi-label")) return [];
  const { clientWidth: w, clientHeight: h } = map.getContainer();
  return map.queryRenderedFeatures(
    [
      [0, 0],
      [w, h],
    ],
    { layers: ["poi-label"] }
  );
}

<<<<<<< HEAD
function fetchDescription(name, searchQuery, setDescription, coords) {
  const prompt = `Write two clearly separated paragraphs about ${name} in ${searchQuery}, coordinates {${coords}}.

Paragraph 1: Describe the place and its significance in a concise way.

Paragraph 2: Provide a brief history or background.

Avoid coordinates and formatting.`;

  const url = `http://localhost:5000/generate`;
  setDescription("Loading description...");
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt })
  })
    .then((response) => response.json())
    .then((data) => {
      let description = data.response;
      description += `\n\nYou can find images of <a href="https://www.google.com/search?q=${encodeURIComponent(name)}
      &tbm=isch" target="_blank" rel="noopener noreferrer">${name}</a> here.`;

      setDescription(description);
    })
    .catch((error) => {
      console.error("Error fetching description:", error);
=======
async function fetchDescription(name, location, coords, setDescription) {
  setDescription("Loading description...");
  try {
    const res = await fetch("http://localhost:5000/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, location, coords }),
>>>>>>> 464255d (move prompt to backend + frontend refactoring)
    });
    const data = await res.json();
    if (!res.ok || !data.response) {
      throw new Error(data.error || "Request failed");
    }
    const imagesLink = `<a href="https://www.google.com/search?q=${encodeURIComponent(
      name
    )}&tbm=isch" target="_blank" rel="noopener noreferrer">${name}</a>`;
    setDescription(`${data.response}\n\nYou can find images of ${imagesLink} here.`);
  } catch (err) {
    console.error("Error fetching description:", err);
    setDescription(`Couldn't load a description for ${name}.`);
  }
}

function addPOIMarkers(map, poiFeatures, ctx, markersRef) {
  for (const feature of poiFeatures) {
    const { name, type } = feature.properties;

    if (type === "Place Of Worship" && name?.toLowerCase().includes("troita")) {
      continue;
    }
    const color = ctx.poiColorMap[type];
    if (!color) continue;

    const marker = new mapboxgl.Marker({ color })
      .setLngLat(feature.geometry.coordinates)
      .addTo(map);

    const [long, lat] = feature.geometry.coordinates;
    const coords = [lat, long];
    const el = marker.getElement();
    el.style.cursor = "pointer";
    el.addEventListener("click", () => {
      const location =
        ctx.searchQueryRef.current ||
        `${lat.toFixed(4)}, ${long.toFixed(4)}`;
      fetchDescription(name, location, coords, ctx.setDescription);
    });

    markersRef.current.push(marker);
  }
}

function loadPOIs(map, ctx, markersRef) {
  for (const marker of markersRef.current) marker.remove();
  markersRef.current.length = 0;

  const pois = getPOIData(map);
  addPOIMarkers(map, pois, ctx, markersRef);
}

function Map({ searchQuery, setDescription, colorMap }) {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const markersRef = useRef([]);

  const ctx = useRef({ searchQueryRef: null, setDescription, poiColorMap: colorMap });
  const searchQueryRef = useRef(searchQuery);

  useEffect(() => { searchQueryRef.current = searchQuery; }, [searchQuery]);
  useEffect(() => { ctx.current.setDescription = setDescription; }, [setDescription]);
  useEffect(() => { ctx.current.poiColorMap = colorMap; }, [colorMap]);

  useEffect(() => {
    if (map.current) return;

    const m = initMap(mapContainer.current);
    map.current = m;
    m.scrollZoom.disable();
    m.doubleClickZoom.disable();
    m.keyboard.disable();

    const onDragEnd = () => {
      loadPOIs(m, {
        searchQueryRef,
        setDescription: ctx.current.setDescription,
        poiColorMap: ctx.current.poiColorMap,
      }, markersRef);
    };
    m.on("dragend", onDragEnd);

    return () => {
      m.off("dragend", onDragEnd);
      m.remove();
      map.current = null;
      markersRef.current = [];
    };
  }, []);

  useEffect(() => {
    const m = map.current;
    if (!m || !searchQuery) return;

    let cancelled = false;

    fetchCenterCoordinates(searchQuery)
      .then((center) => {
        if (cancelled) return;
        m.setCenter(center);
        m.once("idle", () => {
          if (cancelled) return;
          loadPOIs(m, {
            searchQueryRef,
            setDescription: ctx.current.setDescription,
            poiColorMap: ctx.current.poiColorMap,
          }, markersRef);
        });
      })
      .catch((err) => {
        if (!cancelled) console.error(err);
      });

    return () => { cancelled = true; };
  }, [searchQuery]);

  return <div ref={mapContainer} className="map" />;
}

export default Map;