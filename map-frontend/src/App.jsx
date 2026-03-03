import React, { useEffect, useState } from "react";
import {
  MapContainer,
  GeoJSON,
  LayersControl,
  useMap,
  TileLayer,
} from "react-leaflet";
import L from "leaflet";
// Quan trọng: Phải import CSS của Leaflet thì bản đồ mới hiển thị đúng
import "leaflet/dist/leaflet.css";

// Component con để tự động zoom vào dữ liệu
function FitBounds({ data }) {
  const map = useMap();
  useEffect(() => {
    if (data && data.features && data.features.length > 0) {
      const geoJsonLayer = L.geoJSON(data);
      // Chỉ zoom nếu layer thực sự có dữ liệu bounds hợp lệ (có tọa độ thực tế)
      if (geoJsonLayer.getBounds().isValid()) {
        map.fitBounds(geoJsonLayer.getBounds(), { padding: [20, 20] });
        return;
      }
    }

    // Fallback: Nếu không có dữ liệu thực tế, zoom về khu công nghiệp Quang Hưng, Hà Nội
    // Tọa độ gần đúng của KCN Quang Hưng (Phù Cừ, Hưng Yên) hoặc quanh khu vực lân cận
    map.setView([20.73, 106.12], 14);
  }, [data, map]);
  return null;
}

function App() {
  const [buildings, setBuildings] = useState(null);
  const [roads, setRoads] = useState(null);
  const [bounds, setBounds] = useState(null);
  const [garbadge, setGarbadge] = useState(null);
  const [instruction, setInstruction] = useState(null);

  // Gọi lên DB thông qua API khi app web load lên
  useEffect(() => {
    const fetchData = async (url, setter) => {
      try {
        const res = await fetch(url);
        const data = await res.json();
        // Kiểm tra xem dữ liệu có phải là GeoJSON hợp lệ không (tránh lỗi "Invalid GeoJSON object")
        if (data && data.type === "FeatureCollection") {
          setter(data);
        } else {
          console.error(
            `Dữ liệu từ ${url} không phải là GeoJSON hợp lệ:`,
            data,
          );
        }
      } catch (err) {
        console.error(`Lỗi khi lấy dữ liệu từ ${url}:`, err);
      }
    };

    fetchData("http://localhost:3000/api/buildings", setBuildings);
    fetchData("http://localhost:3000/api/roads", setRoads);
    fetchData("http://localhost:3000/api/bounds", setBounds);
    fetchData("http://localhost:3000/api/garbadge", setGarbadge);
    fetchData("http://localhost:3000/api/instruction", setInstruction);
  }, []);

  return (
    <div
      style={{ height: "100vh", width: "100vw", backgroundColor: "#1e1e1e" }}
    >
      <MapContainer
        center={[21.028511, 105.804817]} // Tọa độ trung tâm tạm thời
        zoom={13}
        style={{ height: "100%", width: "100%", background: "transparent" }}
      >
        <FitBounds
          data={bounds || buildings || roads || garbadge || instruction}
        />

        {/* Lớp bản đồ nền của OpenStreetMap */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        {/* Cấu hình các overlay xếp chồng và có thể tắt mở */}
        <LayersControl position="topright">
          {/* Lớp Nhà (Building) bằng màu xanh lơ */}
          {buildings && (
            <LayersControl.Overlay checked name="Buildings">
              <GeoJSON
                data={buildings}
                style={{
                  color: "#0078A8",
                  weight: 1,
                  fillColor: "#00A9E0",
                  fillOpacity: 0.5,
                }}
              />
            </LayersControl.Overlay>
          )}

          {/* Lớp Đường (Road) bằng màu đỏ cam */}
          {roads && (
            <LayersControl.Overlay checked name="Roads">
              <GeoJSON data={roads} style={{ color: "#FF5733", weight: 3 }} />
            </LayersControl.Overlay>
          )}

          {/* Lớp Bounds bằng màu xám đen */}
          {bounds && (
            <LayersControl.Overlay checked name="Bounds">
              <GeoJSON
                data={bounds}
                style={{ color: "#ffffff", weight: 2, fillOpacity: 0.1 }}
              />
            </LayersControl.Overlay>
          )}

          {/* Lớp Garbadge bằng màu nâu/ vàng */}
          {garbadge && (
            <LayersControl.Overlay checked name="Garbadge">
              <GeoJSON
                data={garbadge}
                style={{
                  color: "#8B4513",
                  weight: 2,
                  fillColor: "#D2691E",
                  fillOpacity: 0.5,
                }}
              />
            </LayersControl.Overlay>
          )}

          {/* Lớp Instruction Generated bằng màu tím */}
          {instruction && (
            <LayersControl.Overlay checked name="Instruction Generated">
              <GeoJSON
                data={instruction}
                style={{
                  color: "#800080",
                  weight: 2,
                  fillColor: "#BA55D3",
                  fillOpacity: 0.4,
                }}
              />
            </LayersControl.Overlay>
          )}
        </LayersControl>
      </MapContainer>
    </div>
  );
}

export default App;
