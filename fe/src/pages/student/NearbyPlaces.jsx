import { useEffect, useRef, useState, useCallback } from "react";
import {
  Button, Card, Col, List, Modal, Row, Select, Slider, Spin,
  Tag, Typography, Empty, Alert, Badge, Tooltip, Segmented,
} from "antd";
import {
  EnvironmentOutlined, ReloadOutlined, AimOutlined,
  CarOutlined, PhoneOutlined, ClockCircleOutlined,
  SearchOutlined, UnorderedListOutlined, AppstoreOutlined,
} from "@ant-design/icons";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const { Title, Text } = Typography;

// Fix leaflet default icon paths bị broken khi dùng bundler
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ─── Vị trí mặc định: ĐH Bách Khoa Hà Nội ─────────────────────────────────
const DEFAULT_LOCATION = { lat: 21.0048, lng: 105.8453 };

// ─── Danh mục tiện ích ───────────────────────────────────────────────────────
const CATEGORIES = [
  {
    key: "pharmacy",
    label: "Nhà thuốc",
    icon: "💊",
    color: "#52c41a",
    query: (lat, lng, r) =>
      `[out:json][timeout:25];node["amenity"="pharmacy"](around:${r},${lat},${lng});out 40;`,
  },
  {
    key: "convenience",
    label: "Tiện lợi",
    icon: "🏪",
    color: "#fa8c16",
    query: (lat, lng, r) =>
      `[out:json][timeout:25];node["shop"="convenience"](around:${r},${lat},${lng});out 40;`,
  },
  {
    key: "atm",
    label: "ATM",
    icon: "🏧",
    color: "#1890ff",
    query: (lat, lng, r) =>
      `[out:json][timeout:25];node["amenity"="atm"](around:${r},${lat},${lng});out 40;`,
  },
  {
    key: "food",
    label: "Quán ăn",
    icon: "🍜",
    color: "#f5222d",
    query: (lat, lng, r) =>
      `[out:json][timeout:25];(node["amenity"="restaurant"](around:${r},${lat},${lng});node["amenity"="fast_food"](around:${r},${lat},${lng});node["amenity"="food_court"](around:${r},${lat},${lng}););out 40;`,
  },
  {
    key: "cafe",
    label: "Cà phê",
    icon: "☕",
    color: "#8b4513",
    query: (lat, lng, r) =>
      `[out:json][timeout:25];node["amenity"="cafe"](around:${r},${lat},${lng});out 40;`,
  },
  {
    key: "bank",
    label: "Ngân hàng",
    icon: "🏦",
    color: "#722ed1",
    query: (lat, lng, r) =>
      `[out:json][timeout:25];node["amenity"="bank"](around:${r},${lat},${lng});out 40;`,
  },
  {
    key: "hospital",
    label: "Y tế",
    icon: "🏥",
    color: "#eb2f96",
    query: (lat, lng, r) =>
      `[out:json][timeout:25];(node["amenity"="hospital"](around:${r},${lat},${lng});node["amenity"="clinic"](around:${r},${lat},${lng});node["amenity"="doctors"](around:${r},${lat},${lng}););out 40;`,
  },
  {
    key: "supermarket",
    label: "Siêu thị",
    icon: "🛒",
    color: "#13c2c2",
    query: (lat, lng, r) =>
      `[out:json][timeout:25];(node["shop"="supermarket"](around:${r},${lat},${lng});node["shop"="mall"](around:${r},${lat},${lng}););out 40;`,
  },
  {
    key: "bus_stop",
    label: "Xe buýt",
    icon: "🚌",
    color: "#2f54eb",
    query: (lat, lng, r) =>
      `[out:json][timeout:25];node["highway"="bus_stop"](around:${r},${lat},${lng});out 40;`,
  },
  {
    key: "books",
    label: "Hiệu sách",
    icon: "📚",
    color: "#a0522d",
    query: (lat, lng, r) =>
      `[out:json][timeout:25];node["shop"="books"](around:${r},${lat},${lng});out 40;`,
  },
];

function getCatInfo(key) {
  return CATEGORIES.find((c) => c.key === key) || CATEGORIES[0];
}

function makeCategoryIcon(cat) {
  return L.divIcon({
    className: "",
    html: `<div style="
      width:36px;height:36px;border-radius:50%;
      background:${cat.color};color:#fff;
      display:flex;align-items:center;justify-content:center;
      font-size:18px;border:2px solid #fff;
      box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer;">
      ${cat.icon}
    </div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -20],
  });
}

function makeUserIcon() {
  return L.divIcon({
    className: "",
    html: `<div style="
      width:20px;height:20px;border-radius:50%;
      background:#1890ff;border:3px solid #fff;
      box-shadow:0 0 0 4px rgba(24,144,255,0.3);">
    </div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function calcDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function fmtDist(m) {
  return m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`;
}

function openGoogleMaps(userLat, userLng, destLat, destLng, name) {
  const url = `https://www.google.com/maps/dir/${userLat},${userLng}/${destLat},${destLng}/@${destLat},${destLng},16z?hl=vi`;
  window.open(url, "_blank");
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function NearbyPlaces() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const userMarkerRef = useRef(null);
  const markersLayerRef = useRef(null);

  const [userLocation, setUserLocation] = useState(null);
  const [locationDenied, setLocationDenied] = useState(false);
  const [category, setCategory] = useState("food");
  const [radius, setRadius] = useState(1000);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [viewMode, setViewMode] = useState("map"); // "map" | "list"
  const [hasSearched, setHasSearched] = useState(false);

  // ─── Init map ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (mapInstanceRef.current) return;
    const map = L.map(mapRef.current, { zoomControl: true }).setView(
      [DEFAULT_LOCATION.lat, DEFAULT_LOCATION.lng],
      15
    );
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // ─── Get user location ───────────────────────────────────────────────────
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationDenied(true);
      setUserLocation(DEFAULT_LOCATION);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        setLocationDenied(false);
        // Cập nhật map
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([loc.lat, loc.lng], 15);
        }
        // Cập nhật user marker
        if (userMarkerRef.current) userMarkerRef.current.remove();
        userMarkerRef.current = L.marker([loc.lat, loc.lng], { icon: makeUserIcon() })
          .addTo(mapInstanceRef.current)
          .bindPopup("📍 Vị trí của bạn");
      },
      () => {
        setLocationDenied(true);
        const loc = DEFAULT_LOCATION;
        setUserLocation(loc);
        if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([loc.lat, loc.lng], 15);
        }
        userMarkerRef.current = L.marker([loc.lat, loc.lng], { icon: makeUserIcon() })
          .addTo(mapInstanceRef.current)
          .bindPopup("📍 Vị trí KTX (mặc định)");
      }
    );
  }, []);

  useEffect(() => { requestLocation(); }, [requestLocation]);

  // ─── Search places ───────────────────────────────────────────────────────
  const searchPlaces = useCallback(async () => {
    if (!userLocation) return;
    setLoading(true);
    setHasSearched(true);
    const cat = getCatInfo(category);

    try {
      const query = cat.query(userLocation.lat, userLocation.lng, radius);
      const res = await fetch(
        `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`
      );
      if (!res.ok) throw new Error("Lỗi kết nối Overpass API");
      const data = await res.json();

      // Tính khoảng cách và sắp xếp
      const results = (data.elements || [])
        .filter((el) => el.lat && el.lon)
        .map((el) => ({
          id: el.id,
          name: el.tags?.name || el.tags?.["name:vi"] || `${cat.label} chưa đặt tên`,
          lat: el.lat,
          lng: el.lon,
          tags: el.tags || {},
          distance: calcDistance(userLocation.lat, userLocation.lng, el.lat, el.lon),
        }))
        .sort((a, b) => a.distance - b.distance);

      setPlaces(results);

      // Xóa markers cũ
      markersLayerRef.current.clearLayers();
      const icon = makeCategoryIcon(cat);

      // Vẽ markers mới
      results.forEach((place) => {
        const marker = L.marker([place.lat, place.lng], { icon })
          .addTo(markersLayerRef.current)
          .bindPopup(
            `<b>${place.icon || cat.icon} ${place.name}</b><br/>` +
            `📏 ${fmtDist(place.distance)}`
          );
        marker.on("click", () => {
          setSelected(place);
          setDetailOpen(true);
        });
      });

      // Fit bounds
      if (results.length > 0 && mapInstanceRef.current) {
        const bounds = L.latLngBounds(
          results.map((p) => [p.lat, p.lng]).concat([[userLocation.lat, userLocation.lng]])
        );
        mapInstanceRef.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
      }
    } catch (e) {
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  }, [userLocation, category, radius]);

  const cat = getCatInfo(category);

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 0" }}>
      <Title level={3} style={{ marginBottom: 20 }}>
        <EnvironmentOutlined /> Tiện ích xung quanh KTX
      </Title>

      {/* Controls */}
      <Card
        style={{ marginBottom: 16, borderRadius: 12, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}
        bodyStyle={{ padding: "16px 20px" }}
      >
        {locationDenied && (
          <Alert
            type="warning"
            showIcon
            message="Không lấy được vị trí của bạn. Đang dùng vị trí mặc định (ĐH Bách Khoa)."
            action={<Button size="small" onClick={requestLocation} icon={<AimOutlined />}>Thử lại</Button>}
            style={{ marginBottom: 14 }}
          />
        )}

        <Row gutter={[12, 12]} align="bottom">
          <Col xs={24} sm={14} md={16}>
            <div style={{ marginBottom: 8, fontWeight: 500, fontSize: 13 }}>Danh mục tiện ích</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setCategory(c.key)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 20,
                    border: `2px solid ${category === c.key ? c.color : "#e8e8e8"}`,
                    background: category === c.key ? c.color : "#fff",
                    color: category === c.key ? "#fff" : "#555",
                    fontWeight: category === c.key ? 600 : 400,
                    cursor: "pointer",
                    fontSize: 13,
                    transition: "all 0.2s",
                  }}
                >
                  {c.icon} {c.label}
                </button>
              ))}
            </div>
          </Col>

          <Col xs={24} sm={10} md={8}>
            <div style={{ marginBottom: 8, fontWeight: 500, fontSize: 13 }}>
              Bán kính tìm kiếm:{" "}
              <Text strong style={{ color: "#1890ff" }}>
                {radius >= 1000 ? `${radius / 1000} km` : `${radius} m`}
              </Text>
            </div>
            <Slider
              min={300} max={3000} step={100} value={radius}
              onChange={setRadius}
              marks={{ 300: "300m", 1000: "1km", 2000: "2km", 3000: "3km" }}
              tooltip={{ formatter: (v) => (v >= 1000 ? `${v / 1000}km` : `${v}m`) }}
            />
          </Col>
        </Row>

        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <Button
            type="primary"
            size="large"
            icon={loading ? undefined : <SearchOutlined />}
            loading={loading}
            onClick={searchPlaces}
            disabled={!userLocation}
            style={{ background: cat.color, borderColor: cat.color, fontWeight: 600 }}
          >
            {loading ? "Đang tìm..." : `Tìm ${cat.icon} ${cat.label}`}
          </Button>
          <Button icon={<AimOutlined />} onClick={requestLocation} title="Cập nhật vị trí">Vị trí</Button>
          {places.length > 0 && (
            <Segmented
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: "map",  icon: <AppstoreOutlined />,    label: "Bản đồ" },
                { value: "list", icon: <UnorderedListOutlined />, label: "Danh sách" },
              ]}
            />
          )}
        </div>
      </Card>

      <Row gutter={16}>
        {/* MAP */}
        <Col xs={24} md={viewMode === "map" ? 24 : 13}>
          <div style={{ position: "relative" }}>
            <div
              ref={mapRef}
              style={{
                height: viewMode === "map" ? 520 : 460,
                borderRadius: 12,
                overflow: "hidden",
                boxShadow: "0 4px 16px rgba(0,0,0,.1)",
                border: "1px solid #e8e8e8",
              }}
            />
            {loading && (
              <div style={{
                position: "absolute", inset: 0, background: "rgba(255,255,255,.7)",
                display: "flex", alignItems: "center", justifyContent: "center",
                borderRadius: 12, zIndex: 999,
              }}>
                <Spin size="large" tip="Đang tìm kiếm..." />
              </div>
            )}
            {places.length > 0 && (
              <div style={{
                position: "absolute", top: 12, right: 12, background: "rgba(255,255,255,.95)",
                padding: "6px 14px", borderRadius: 20, zIndex: 998,
                boxShadow: "0 2px 8px rgba(0,0,0,.15)", fontWeight: 600, fontSize: 13,
              }}>
                {cat.icon} {places.length} kết quả
              </div>
            )}
          </div>
        </Col>

        {/* LIST (chỉ hiện khi list mode hoặc luôn hiện bên phải trên desktop) */}
        {(viewMode === "list" || (viewMode === "map" && places.length > 0)) && (
          <Col xs={24} md={viewMode === "map" ? 0 : 11} style={viewMode === "map" ? { display: "none" } : {}}>
            <div
              style={{
                height: 460,
                overflowY: "auto",
                paddingRight: 4,
              }}
            >
              {!hasSearched ? (
                <Empty description="Chọn danh mục và bấm Tìm kiếm" />
              ) : places.length === 0 ? (
                <Empty description={`Không tìm thấy ${cat.label} trong vòng ${fmtDist(radius)}`} />
              ) : (
                <List
                  dataSource={places}
                  renderItem={(place, idx) => (
                    <Card
                      key={place.id}
                      size="small"
                      hoverable
                      style={{ marginBottom: 8, borderRadius: 10, cursor: "pointer" }}
                      onClick={() => {
                        setSelected(place);
                        setDetailOpen(true);
                        if (mapInstanceRef.current) {
                          mapInstanceRef.current.setView([place.lat, place.lng], 17);
                        }
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                        <div style={{
                          width: 42, height: 42, borderRadius: "50%",
                          background: cat.color, display: "flex",
                          alignItems: "center", justifyContent: "center",
                          fontSize: 20, flexShrink: 0,
                        }}>
                          {cat.icon}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 2 }}>
                            <Badge count={idx + 1} size="small" color={cat.color} style={{ marginRight: 6 }} />
                            {place.name}
                          </div>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <Tag color="blue" icon={<EnvironmentOutlined />} style={{ fontSize: 11 }}>
                              {fmtDist(place.distance)}
                            </Tag>
                            {place.tags?.opening_hours && (
                              <Tag icon={<ClockCircleOutlined />} style={{ fontSize: 11 }}>
                                {place.tags.opening_hours}
                              </Tag>
                            )}
                            {place.tags?.phone && (
                              <Tag icon={<PhoneOutlined />} color="green" style={{ fontSize: 11 }}>
                                {place.tags.phone}
                              </Tag>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  )}
                />
              )}
            </div>
          </Col>
        )}
      </Row>

      {/* Hiển thị list ngay dưới map (chế độ map) */}
      {viewMode === "map" && places.length > 0 && (
        <Card
          size="small"
          style={{ marginTop: 12, borderRadius: 12, maxHeight: 320, overflowY: "auto" }}
          title={<span style={{ fontWeight: 600 }}>{cat.icon} {places.length} địa điểm gần nhất</span>}
        >
          <List
            size="small"
            dataSource={places.slice(0, 15)}
            renderItem={(place, idx) => (
              <List.Item
                key={place.id}
                style={{ cursor: "pointer", borderRadius: 8, padding: "8px 6px" }}
                onClick={() => {
                  setSelected(place);
                  setDetailOpen(true);
                  if (mapInstanceRef.current) mapInstanceRef.current.setView([place.lat, place.lng], 17);
                }}
                actions={[
                  <Button
                    key="nav"
                    size="small"
                    type="primary"
                    icon={<CarOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      openGoogleMaps(userLocation.lat, userLocation.lng, place.lat, place.lng, place.name);
                    }}
                    style={{ background: cat.color, borderColor: cat.color }}
                  >
                    Đường đi
                  </Button>,
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <span style={{
                      width: 32, height: 32, borderRadius: "50%",
                      background: cat.color, color: "#fff",
                      display: "inline-flex", alignItems: "center",
                      justifyContent: "center", fontSize: 16,
                    }}>
                      {cat.icon}
                    </span>
                  }
                  title={
                    <span>
                      <Badge count={idx + 1} size="small" color={cat.color} style={{ marginRight: 6 }} />
                      <Text strong style={{ fontSize: 13 }}>{place.name}</Text>
                    </span>
                  }
                  description={
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <Tag color="blue" style={{ fontSize: 11 }}><EnvironmentOutlined /> {fmtDist(place.distance)}</Tag>
                      {place.tags?.opening_hours && (
                        <Tag style={{ fontSize: 11 }}><ClockCircleOutlined /> {place.tags.opening_hours}</Tag>
                      )}
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        </Card>
      )}

      {/* Detail Modal */}
      <Modal
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        width={460}
        destroyOnClose
      >
        {selected && (
          <div>
            <div style={{
              background: `linear-gradient(135deg, ${cat.color}22, ${cat.color}08)`,
              border: `2px solid ${cat.color}44`,
              borderRadius: 12, padding: 20, marginBottom: 16,
            }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>{cat.icon}</div>
              <Title level={4} style={{ margin: 0 }}>{selected.name}</Title>
              <Tag color="blue" style={{ marginTop: 8 }}>
                <EnvironmentOutlined /> Cách bạn {fmtDist(selected.distance)}
              </Tag>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {selected.tags?.opening_hours && (
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <ClockCircleOutlined style={{ color: "#fa8c16" }} />
                  <Text>Giờ mở cửa: <Text strong>{selected.tags.opening_hours}</Text></Text>
                </div>
              )}
              {selected.tags?.phone && (
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <PhoneOutlined style={{ color: "#52c41a" }} />
                  <Text>Điện thoại: <Text strong copyable>{selected.tags.phone}</Text></Text>
                </div>
              )}
              {selected.tags?.["addr:street"] && (
                <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <EnvironmentOutlined style={{ color: "#1890ff", marginTop: 3 }} />
                  <Text>
                    {[selected.tags["addr:housenumber"], selected.tags["addr:street"], selected.tags["addr:city"]].filter(Boolean).join(", ")}
                  </Text>
                </div>
              )}
              {selected.tags?.website && (
                <div>
                  <a href={selected.tags.website} target="_blank" rel="noreferrer">
                    🌐 {selected.tags.website}
                  </a>
                </div>
              )}
              {selected.tags?.["brand"] && (
                <div><Text type="secondary">Thương hiệu: {selected.tags.brand}</Text></div>
              )}
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <Button
                type="primary"
                block
                size="large"
                icon={<CarOutlined />}
                onClick={() => openGoogleMaps(userLocation.lat, userLocation.lng, selected.lat, selected.lng, selected.name)}
                style={{ background: cat.color, borderColor: cat.color, fontWeight: 600 }}
              >
                Xem đường đi (Google Maps)
              </Button>
            </div>
            <div style={{ textAlign: "center", marginTop: 8 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Tọa độ: {selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}
              </Text>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
