// Create map
const map = L.map("map").setView([27.5, 90.4], 8);

// Basemap
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap contributors"
}).addTo(map);

//  Layer groups
const dzongkhagLayer = L.layerGroup().addTo(map);
const healthLayer = L.layerGroup().addTo(map);

// Store counts
let dzongkhagCounts = {};
let dzongkhagFeatures = null;


//  Loading health centers 
fetch("../Data/bhutan_health_center.geojson")
  .then(res => res.json())
  .then(healthData => {

    // Plot health points
    L.geoJSON(healthData, {
      pointToLayer: function(feature, latlng) {
        return L.circleMarker(latlng, {
          radius: 5,
          color: "red",
          fillColor: "red",
          fillOpacity: 0.8
        });
      }
    }).addTo(healthLayer);

    // Store points
    const points = [];

    healthData.features.forEach(f => {
      const coords = f.geometry.coordinates;
      points.push({
        lat: coords[1],
        lon: coords[0]
      });
    });

    // Loading dzongkhag 
    fetch("../Data/bhutan_dzong_web.geojson")
      .then(res => res.json())
      .then(dzData => {

        dzongkhagFeatures = dzData;

        L.geoJSON(dzData, {
          style: {
            color: "black",
            weight: 1,
            fillColor: "orange",
            fillOpacity: 0.3
          },

          onEachFeature: function(feature, layer) {

            const dzName = feature.properties.Dzongkhag || feature.properties.NAME_1;

            let count = 0;

            // 🧠 Count points inside polygon
            points.forEach(p => {
              if (leafletPip.pointInLayer([p.lon, p.lat], layer).length > 0) {
                count++;
              }
            });

            dzongkhagCounts[dzName] = count;

            // 📊 Popup
            layer.bindPopup(
              `<b>${dzName}</b><br>
               Number of Health Centers: ${count}`
            );
          }

        }).addTo(dzongkhagLayer);

      });

  });


// 🎛️ Layer control (FIXED)
const overlayMaps = {
  "Dzongkhag Boundary": dzongkhagLayer,
  "Health Centers": healthLayer
};

L.control.layers(null, overlayMaps).addTo(map);