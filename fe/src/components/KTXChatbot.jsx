import { useState, useRef, useEffect } from "react";
import { Input, Button } from "antd";
import {
  MessageOutlined,
  CloseOutlined,
  SendOutlined,
  RobotOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
const MAIN_RED = "#cf0624";

async function fetchPublic(path) {
  try {
    const res = await fetch(`${BASE_URL}${path}`);
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0111/g, "d");
}

/**
 * parseQuery – trích xuất intent + entities từ câu hỏi tự nhiên
 * Trả về { intent, entities: { building, roomNumber, month, year, gender } }
 */
function parseQuery(raw) {
  const t = normalize(raw);

  // --- Trích xuất thực thể ---
  const buildingMatch = t.match(/\b(b\d+)\b/);
  const building = buildingMatch ? buildingMatch[1].toUpperCase() : null;

  const roomMatch = t.match(/(?:phong|p\.?)\s*(\d{2,4})/);
  const roomNumber = roomMatch ? roomMatch[1] : null;

  const monthMatch = t.match(/thang\s*(\d{1,2})|\bt(\d{1,2})\b/);
  const month = monthMatch ? Number(monthMatch[1] || monthMatch[2]) : null;

  const yearMatch = t.match(/nam\s*(20\d{2})/);
  const year = yearMatch ? Number(yearMatch[1]) : null;

  const isFemaleQuery = /\b(nu|con gai|sinh vien nu|ban nu|cho nu|danh cho nu)\b/.test(t);
  const isMaleQuery =
    /\b(con trai|sinh vien nam|ban nam|nam sinh|cho nam|danh cho nam)\b/.test(t) ||
    /\bphong\s+(cho\s+)?nam\b/.test(t);
  const gender = isFemaleQuery ? "Nữ" : isMaleQuery ? "Nam" : null;

  const entities = { building, roomNumber, month, year, gender };

  // --- Nhận diện intent ---
  if (/^(xin chao|chao|hello|hi|alo|hey)/.test(t))
    return { intent: "greeting", entities };

  if (/bao nhieu toa|may toa|co nhung toa|danh sach toa|cac toa|ten toa/.test(t))
    return { intent: "buildings_list", entities };

  if (/bao nhieu phong|so luong phong|tong so phong|co may phong|co nhieu phong/.test(t))
    return { intent: "rooms_count", entities };

  if (/phong trong|con phong|con cho|dang trong|phong kha dung|tim phong|phong nao trong/.test(t))
    return { intent: "available_rooms", entities };

  if (
    gender &&
    /(phong|cho o|giuong|toa|day|khu|danh cho|cho nam|cho nu|sinh vien nam|sinh vien nu)/.test(t)
  )
    return { intent: "gender_rooms", entities };

  if (/gia phong|tien phong|phi phong|bao nhieu tien|chi phi phong|hoc phi/.test(t))
    return { intent: "room_price", entities };

  if (/dien nuoc|tien dien|tien nuoc|phi dien|phi nuoc|gia dien|gia nuoc|chi so dien|chi so nuoc/.test(t))
    return { intent: "utilities", entities };

  if (/ky dang ky|thong tin ky|nam hoc|thoi gian o|mo dang ky|dang ky con mo|khi nao mo/.test(t))
    return { intent: "period_info", entities };

  if (/huong dan|lam the nao|quy trinh|cach dang ky|dang ky nhu the nao|thu tuc|buoc nao/.test(t))
    return { intent: "how_to_register", entities };

  if (/lien he|dia chi|email|so dien thoai|sdt|van phong|ban quan ly/.test(t))
    return { intent: "contact", entities };

  if (/trang thiet bi|thiet bi|noi that|giuong|tu quan ao|ban hoc|quat|dieu hoa/.test(t))
    return { intent: "facilities", entities };

  if (/noi quy|quy dinh|vi pham|gio dong cua|ky luat/.test(t))
    return { intent: "rules", entities };

  if (/uu tien|ho ngheo|dan toc|can ngheo|chinh sach/.test(t))
    return { intent: "priority", entities };

  if (/\b(su co|bao cao su co|bi hong|hong hoc|hu hong|hu|sua chua)\b/.test(t))
    return { intent: "incident", entities };

  if (/hop dong|ky hop dong|gia han|tra phong/.test(t))
    return { intent: "contract", entities };

  if (/wifi|internet|mang/.test(t))
    return { intent: "wifi", entities };

  // Nếu chỉ có tên tòa thì trả về building_info
  if (building && !roomNumber)
    return { intent: "building_info", entities };

  // Nếu có số phòng cụ thể
  if (roomNumber)
    return { intent: "room_detail", entities };

  return { intent: "unknown", entities };
}

const QUICK_DEFAULTS = [
  "Có bao nhiêu tòa nhà?",
  "Còn phòng trống không?",
  "Giá phòng bao nhiêu?",
  "Kỳ đăng ký hiện tại?",
  "Cách đăng ký phòng?",
  "Liên hệ ở đâu?",
];

const INTRO = {
  text: "Xin chào! 👋 Tôi là **Trợ lý KTX** – hệ thống hỏi đáp tự động của Ký túc xá Đại học Bách khoa Hà Nội.\n\nBạn có thể hỏi tôi về phòng ở, giá cả, quy trình đăng ký, và nhiều hơn nữa!",
  quickReplies: QUICK_DEFAULTS,
};

async function generateResponse(raw) {
  const { intent, entities } = parseQuery(raw);
  const { building, roomNumber, gender } = entities;

  switch (intent) {
    case "greeting":
      return {
        text: "Xin chào! 😊 Tôi có thể giúp gì cho bạn hôm nay?",
        quickReplies: QUICK_DEFAULTS,
      };

    // ── Danh sách tòa nhà ──────────────────────────────────────────
    case "buildings_list": {
      const buildings = await fetchPublic("/rooms/public/buildings");
      if (Array.isArray(buildings) && buildings.length) {
        const list = buildings
          .map((b) => `• **${b.name}** – ${b.total_floors} tầng | ${b.total_rooms} phòng | Còn trống: **${b.available_rooms}**`)
          .join("\n");
        return {
          text: `🏢 Ký túc xá có **${buildings.length} tòa nhà**:\n\n${list}\n\nBạn muốn biết thêm về tòa nào?`,
          quickReplies: buildings.slice(0, 4).map((b) => `Tòa ${b.name}?`).concat(["Giá phòng?"]),
        };
      }
      return {
        text: "🏢 Ký túc xá gồm các tòa: **B1, B3, B5, B6, B7, B8, B9, B10, B13**.",
        quickReplies: ["Tòa B6?", "Tòa B10?", "Còn phòng trống không?"],
      };
    }

    // ── Thông tin chi tiết một tòa ─────────────────────────────────
    case "building_info": {
      if (!building) {
        return { text: "Bạn muốn hỏi về tòa nào? (VD: Tòa B6, Tòa B10...)", quickReplies: ["Tòa B6?", "Tòa B9?", "Tòa B10?"] };
      }
      const buildings = await fetchPublic("/rooms/public/buildings");
      const found = Array.isArray(buildings) && buildings.find((b) => b.name.toUpperCase() === building);
      if (found) {
        const occupancyPct = found.total_capacity ? Math.round((found.total_occupancy / found.total_capacity) * 100) : 0;
        const priceRange = found.min_price === found.max_price
          ? `${(found.min_price ?? 0).toLocaleString()}đ`
          : `${(found.min_price ?? 0).toLocaleString()}đ – ${(found.max_price ?? 0).toLocaleString()}đ`;
        return {
          text: `🏢 **Tòa ${found.name}:**\n\n• Số tầng: **${found.total_floors}**\n• Tổng phòng: **${found.total_rooms}**\n• Phòng còn trống: **${found.available_rooms}**\n• Phòng đã đầy: **${found.full_rooms}**\n• Tổng chỗ: ${found.total_capacity} | Đang ở: ${found.total_occupancy} (${occupancyPct}%)\n• Giá: **${priceRange}/kỳ/SV**`,
          quickReplies: [`${building} còn phòng trống không?`, "Giá phòng?", "Đăng ký như thế nào?"],
        };
      }
      return {
        text: `Không tìm thấy tòa **${building}** trong hệ thống. Các tòa hiện có: B1, B3, B5, B6, B7, B8, B9, B10, B13.`,
        quickReplies: ["Danh sách tòa nhà?", "Còn phòng trống không?"],
      };
    }

    // ── Số lượng phòng ─────────────────────────────────────────────
    case "rooms_count": {
      if (building) {
        // Hỏi số phòng của một tòa cụ thể
        const rooms = await fetchPublic(`/rooms/public?building=${building}`);
        if (Array.isArray(rooms) && rooms.length > 0) {
          const available = rooms.filter((r) => r.status === "available" && r.available_slots > 0).length;
          const full = rooms.filter((r) => r.status === "full").length;
          return {
            text: `🚪 **Tòa ${building}** có **${rooms.length} phòng**:\n\n• ✅ Còn trống: **${available} phòng**\n• 🔴 Đã đầy: **${full} phòng**\n• Tổng sức chứa: ${rooms.reduce((s, r) => s + r.capacity, 0)} chỗ`,
            quickReplies: [`${building} còn phòng trống không?`, "Giá phòng?", "Danh sách tòa nhà?"],
          };
        }
        return {
          text: `Không tìm thấy thông tin về tòa **${building}**. Vui lòng kiểm tra lại tên tòa (VD: B1, B6...).`,
          quickReplies: ["Danh sách tòa nhà?"],
        };
      }
      // Hỏi tổng số phòng toàn KTX
      const buildings = await fetchPublic("/rooms/public/buildings");
      if (Array.isArray(buildings) && buildings.length) {
        const totalRooms = buildings.reduce((s, b) => s + b.total_rooms, 0);
        const totalAvail = buildings.reduce((s, b) => s + b.available_rooms, 0);
        return {
          text: `🚪 Ký túc xá có tổng cộng **${totalRooms} phòng** trên **${buildings.length} tòa nhà**, hiện còn **${totalAvail} phòng trống**.\n\n_Hỏi cụ thể: "Tòa B6 có bao nhiêu phòng?"_`,
          quickReplies: ["Còn phòng trống không?", "Giá phòng?", "Danh sách tòa nhà?"],
        };
      }
      return {
        text: "🚪 Ký túc xá có hơn **400 phòng** phục vụ hơn 4.000 sinh viên mỗi kỳ.",
        quickReplies: ["Còn phòng trống không?", "Giá phòng?"],
      };
    }

    // ── Phòng còn trống ────────────────────────────────────────────
    case "available_rooms": {
      const qs = building ? `?building=${building}&status=available` : "?status=available";
      const rooms = await fetchPublic(`/rooms/public${qs}`);
      if (Array.isArray(rooms) && rooms.length > 0) {
        const filtered = rooms.filter((r) => r.available_slots > 0);
        if (filtered.length === 0) {
          return {
            text: `😔 Tòa **${building}** hiện **không còn phòng trống**. Bạn có thể hỏi về các tòa khác.`,
            quickReplies: ["Danh sách tòa nhà?", "Liên hệ ở đâu?"],
          };
        }
        const preview = filtered.slice(0, 5).map(
          (r) => `• Phòng **${r.room_number}** – Tòa ${r.building_name} | ${r.kind_of_room} | Còn **${r.available_slots} chỗ** | ${(r.price ?? 0).toLocaleString()}đ/kỳ`
        );
        const extra = filtered.length > 5 ? `\n_...và ${filtered.length - 5} phòng khác_` : "";
        const header = building
          ? `✅ Tòa **${building}** còn **${filtered.length} phòng** có chỗ trống:`
          : `✅ Hiện có **${filtered.length} phòng** còn chỗ:`;
        return {
          text: `${header}\n\n${preview.join("\n")}${extra}\n\n_Đăng nhập để đăng ký phòng._`,
          quickReplies: ["Cách đăng ký phòng?", "Giá phòng?"],
          action: { label: "Đăng ký ngay", path: "/login" },
        };
      }
      return {
        text: `🔐 Không tìm thấy phòng trống${building ? ` tòa **${building}**` : ""}. Vui lòng liên hệ Ban quản lý hoặc thử tòa khác.`,
        quickReplies: ["Liên hệ ở đâu?", "Danh sách tòa nhà?"],
      };
    }

    // ── Phòng theo giới tính ──────────────────────────────────────
    case "gender_rooms": {
      if (!gender) {
        return {
          text: "Bạn muốn hỏi phòng dành cho **Nam** hay **Nữ**?",
          quickReplies: ["Phòng dành cho nam?", "Phòng dành cho nữ?"],
        };
      }

      const query = new URLSearchParams();
      if (building) query.set("building", building);
      query.set("gender", gender);

      const rooms = await fetchPublic(`/rooms/public?${query.toString()}`);
      if (Array.isArray(rooms) && rooms.length > 0) {
        const availableRooms = rooms.filter(
          (r) => r.status === "available" && r.available_slots > 0
        );
        const fullRooms = rooms.filter((r) => r.status === "full");
        const maintenanceRooms = rooms.filter((r) => r.status === "maintenance");
        const preview = rooms.slice(0, 6).map((r) => {
          const status =
            r.status === "available" && r.available_slots > 0
              ? `còn **${r.available_slots} chỗ**`
              : r.status === "full"
                ? "**đã đầy**"
                : "**đang bảo trì**";
          return `• Phòng **${r.room_number}** – Tòa ${r.building_name} | ${r.kind_of_room} | ${status} | ${(r.price ?? 0).toLocaleString()}đ/kỳ`;
        });
        const extra =
          rooms.length > 6 ? `\n_...và ${rooms.length - 6} phòng khác_` : "";
        const scope = building ? `tòa **${building}**` : "toàn KTX";

        return {
          text: `🚪 Phòng dành cho sinh viên **${gender}** ở ${scope}:\n\n• Tổng số: **${rooms.length} phòng**\n• Còn chỗ: **${availableRooms.length} phòng**\n• Đã đầy: **${fullRooms.length} phòng**\n• Bảo trì: **${maintenanceRooms.length} phòng**\n\n${preview.join("\n")}${extra}`,
          quickReplies: [
            building
              ? `${building} còn phòng cho ${gender.toLowerCase()} không?`
              : `Còn phòng cho ${gender.toLowerCase()} không?`,
            "Cách đăng ký phòng?",
            "Giá phòng?",
          ],
        };
      }

      return {
        text: `Hiện chưa tìm thấy phòng dành cho sinh viên **${gender}**${building ? ` ở tòa **${building}**` : ""}. Bạn có thể hỏi tòa khác hoặc liên hệ Ban quản lý KTX.`,
        quickReplies: ["Danh sách tòa nhà?", "Liên hệ ở đâu?"],
      };
    }

    // ── Thông tin phòng cụ thể ─────────────────────────────────────
    case "room_detail": {
      if (!roomNumber) {
        return { text: "Bạn muốn hỏi về phòng số mấy? (VD: phòng 101 tòa B1)", quickReplies: ["Còn phòng trống không?"] };
      }
      const qs = building ? `?room_number=${roomNumber}&building=${building}` : `?room_number=${roomNumber}`;
      const rooms = await fetchPublic(`/rooms/public${qs}`);
      if (Array.isArray(rooms) && rooms.length > 0) {
        const r = rooms[0];
        const statusLabel = r.status === "available" && r.available_slots > 0
          ? `✅ Còn **${r.available_slots} chỗ trống**`
          : r.status === "full" ? "🔴 **Đã đầy chỗ**"
          : r.status === "maintenance" ? "🔧 **Đang bảo trì**" : r.status;
        return {
          text: `🚪 **Phòng ${r.room_number} – Tòa ${r.building_name}:**\n\n• Loại phòng: **${r.kind_of_room}**\n• Sức chứa: **${r.capacity} người** | Đang ở: ${r.current_occupancy}\n• Tình trạng: ${statusLabel}\n• Giá thuê: **${(r.price ?? 0).toLocaleString()}đ/kỳ/SV**\n• Dành cho: ${r.gender}`,
          quickReplies: r.available_slots > 0 ? ["Cách đăng ký phòng?", "Đăng ký ngay"] : ["Tòa " + r.building_name + " còn phòng trống không?", "Danh sách tòa nhà?"],
        };
      }
      return {
        text: `Không tìm thấy phòng **${roomNumber}**${building ? ` tòa ${building}` : ""}. Kiểm tra lại số phòng hoặc tên tòa.`,
        quickReplies: ["Còn phòng trống không?", "Danh sách tòa nhà?"],
      };
    }

    // ── Giá phòng ─────────────────────────────────────────────────
    case "room_price": {
      if (building) {
        const rooms = await fetchPublic(`/rooms/public?building=${building}`);
        if (Array.isArray(rooms) && rooms.length > 0) {
          const prices = [...new Set(rooms.map((r) => r.price))].sort((a, b) => a - b);
          const kinds = [...new Set(rooms.map((r) => r.kind_of_room))];
          const caps = [...new Set(rooms.map((r) => r.capacity))].sort((a, b) => a - b);
          return {
            text: `💰 **Giá phòng tòa ${building}:**\n\n• Loại phòng: ${kinds.join(", ")}\n• Sức chứa: ${caps.join(", ")} người/phòng\n• Giá: **${prices.map((p) => p.toLocaleString() + "đ").join(" – ")}/kỳ/SV**\n\n_Ngoài ra có tiền điện nước thực tế._`,
            quickReplies: [`${building} còn phòng trống không?`, "Tiền điện nước?", "Kỳ đăng ký?"],
          };
        }
      }
      const buildings = await fetchPublic("/rooms/public/buildings");
      if (Array.isArray(buildings) && buildings.length) {
        const list = buildings
          .filter((b) => b.min_price)
          .map((b) => {
            const p = b.min_price === b.max_price
              ? `${b.min_price.toLocaleString()}đ`
              : `${b.min_price.toLocaleString()}–${b.max_price.toLocaleString()}đ`;
            return `• 🏢 **${b.name}**: **${p}/kỳ/SV**`;
          }).join("\n");
        return {
          text: `💰 **Giá phòng theo tòa (kỳ/SV):**\n\n${list}\n\n_Ngoài ra có tiền điện nước thực tế._`,
          quickReplies: ["Tiền điện nước?", "Còn phòng trống?", "Kỳ đăng ký?"],
        };
      }
      return {
        text: `💰 **Mức giá tham khảo theo kỳ:**\n\n• Phòng 6 người: **6.540.000đ/SV**\n• Phòng 8 người: **4.620.000đ/SV**\n• Phòng 10 người: **3.540.000đ/SV**\n• Phòng 12 người: **3.200.000đ/SV**\n\n_Hỏi cụ thể: "Giá phòng tòa B6?"_`,
        quickReplies: ["Tiền điện nước?", "Còn phòng trống?"],
      };
    }

    // ── Điện nước ──────────────────────────────────────────────────
    case "utilities": {
      const roomInfo = roomNumber
        ? ` phòng **${roomNumber}**${building ? ` tòa ${building}` : ""}`
        : "";
      if (roomNumber) {
        return {
          text: `⚡💧 **Tiền điện nước${roomInfo}:**\n\nĐơn giá áp dụng:\n• Điện: **2.877đ/kWh**\n• Nước: **25.000đ/m³**\n\n_Chỉ số tiêu thụ cụ thể của từng phòng được quản lý ghi nhận hàng tháng. Vui lòng **đăng nhập** để xem hóa đơn chi tiết của bạn._`,
          quickReplies: ["Đăng nhập", "Giá phòng?"],
          action: { label: "Đăng nhập xem hóa đơn", path: "/login" },
        };
      }
      return {
        text: `⚡💧 **Tiền điện nước:**\n\n• Điện: **2.877đ/kWh**\n• Nước: **25.000đ/m³**\n\n_Hỏi cụ thể: "Tiền điện phòng 101 tòa B1" → đăng nhập để xem chi tiết._`,
        quickReplies: ["Giá phòng?", "Đăng nhập"],
      };
    }

    // ── Kỳ đăng ký ────────────────────────────────────────────────
    case "period_info": {
      const period = await fetchPublic("/periods/public/active");
      if (period) {
        const openDate = period.open_date?.split("T")[0] ?? "N/A";
        const closeDate = period.close_date?.split("T")[0] ?? "hết chỗ";
        return {
          text: `📅 **Kỳ đăng ký hiện tại:**\n\n• Tên: **${period.name}**\n• Thời gian ở: ${period.started_date} → ${period.end_date}\n• Mở đăng ký: ${openDate}\n• Đóng: ${closeDate}\n• Trạng thái: **${period.is_active ? "🟢 Đang mở" : "🔴 Đã đóng"}**`,
          quickReplies: ["Cách đăng ký phòng?", "Còn phòng trống?"],
        };
      }
      return {
        text: `📅 **Kỳ đăng ký: Kỳ I – 2025–2026**\n\n• Thời gian ở: 01/09/2025 – 28/02/2026\n• Trạng thái: 🟢 **Đang mở**`,
        quickReplies: ["Cách đăng ký phòng?", "Giá phòng?"],
      };
    }

    case "how_to_register":
      return {
        text: `📋 **Quy trình đăng ký phòng KTX:**\n\n1. 🔐 Tạo tài khoản / đăng nhập\n2. 📝 Hoàn thiện hồ sơ cá nhân (MSSV, CCCD, địa chỉ...)\n3. 🏠 Chọn phòng còn trống phù hợp\n4. 📤 Gửi đơn → chờ quản lý xét duyệt\n5. 💳 Thanh toán tiền phòng sau khi được duyệt\n6. ✅ Nhận hợp đồng và dọn vào ở!\n\n_Sinh viên ưu tiên (hộ nghèo, DTTS...) được xét trước._`,
        quickReplies: ["Đăng ký ngay", "Còn phòng trống?", "Giá phòng?"],
        action: { label: "Đăng ký tài khoản", path: "/register" },
      };

    case "contact":
      return {
        text: `📞 **Thông tin liên hệ Ban quản lý KTX:**\n\n• 📍 Đại học Bách khoa Hà Nội, Số 1 Đại Cồ Việt\n• 📧 **ktx@hust.edu.vn**\n• ☎️ **(024) 3869 2000**\n• 🕐 Giờ làm việc: 8:00–17:00, Thứ 2–Thứ 6`,
        quickReplies: ["Cách đăng ký phòng?", "Kỳ đăng ký?"],
      };

    case "facilities":
      return {
        text: `🛏️ **Trang thiết bị tiêu chuẩn mỗi phòng:**\n\n• 🛏️ Giường tầng sắt (1 giường/sv)\n• 🚪 Tủ quần áo cá nhân\n• 📚 Bàn học + ghế\n• 🌀 Quạt trần\n• ❄️ Điều hòa nhiệt độ\n• 🚿 Nhà vệ sinh khép kín\n• 🔥 Bình nóng lạnh`,
        quickReplies: ["Giá phòng?", "Các tòa nhà?", "Đăng ký phòng?"],
      };

    case "rules":
      return {
        text: `📜 **Một số nội quy KTX:**\n\n• ⏰ Giờ đóng cửa: **23:00**\n• 🚫 Không đưa khách vào phòng sau 22:00\n• 🧹 Vệ sinh phòng và hành lang định kỳ\n• 🔌 Không dùng thiết bị điện công suất cao\n• 💳 Thanh toán đúng hạn\n• 🔇 Giữ yên tĩnh sau 22:00`,
        quickReplies: ["Đăng ký phòng?", "Liên hệ ở đâu?"],
      };

    case "priority":
      return {
        text: `⭐ **Chính sách ưu tiên:**\n\n• 🏘️ Sinh viên thuộc **hộ nghèo / cận nghèo**\n• 🌿 Sinh viên **dân tộc thiểu số**\n• 🎖️ Sinh viên diện **chính sách đặc biệt**\n• 📍 Sinh viên đến từ **tỉnh xa** (ưu tiên theo khoảng cách)\n\n_Cần cung cấp giấy tờ chứng minh khi đăng ký._`,
        quickReplies: ["Cách đăng ký?", "Đăng ký ngay"],
      };

    case "incident":
      return {
        text: `🔧 **Báo cáo sự cố:**\n\nNếu phòng có hỏng hóc (điện, nước, cơ sở vật chất...), bạn có thể:\n\n• Đăng nhập → vào **"Báo cáo sự cố"**\n• Mô tả vấn đề và vị trí\n• Quản lý sẽ phân công xử lý và phản hồi qua hệ thống`,
        quickReplies: ["Đăng nhập", "Liên hệ ở đâu?"],
      };

    case "contract":
      return {
        text: `📄 **Hợp đồng & Gia hạn:**\n\n• Hợp đồng được lập sau khi thanh toán đủ tiền phòng\n• Thời hạn theo từng kỳ học (6 tháng)\n• Để **gia hạn**: nộp đơn trước khi kỳ kết thúc qua hệ thống\n• Để **trả phòng**: gửi yêu cầu, thanh toán dư nợ và bàn giao phòng`,
        quickReplies: ["Cách đăng ký?", "Liên hệ ở đâu?"],
      };

    case "wifi":
      return {
        text: `🌐 **WiFi / Internet:**\n\nKý túc xá có hệ thống WiFi phủ sóng trong toàn khu. Sinh viên nội trú sử dụng miễn phí.\n\n_Nếu gặp sự cố mạng, liên hệ Ban quản lý KTX._`,
        quickReplies: ["Liên hệ ở đâu?", "Trang thiết bị?"],
      };

    default:
      return {
        text: `Xin lỗi, tôi chưa hiểu câu hỏi của bạn. 🤔\n\nBạn có thể hỏi tôi về:\n• Tòa nhà & phòng (VD: "Tòa B6 có bao nhiêu phòng?")\n• Giá phòng (VD: "Giá phòng tòa B10?")\n• Phòng trống (VD: "B1 còn phòng không?")\n• Tiền điện nước\n• Kỳ đăng ký, quy trình đăng ký\n• Thông tin liên hệ`,
        quickReplies: QUICK_DEFAULTS,
      };
  }
}


function FormattedText({ text }) {
  if (!text) return null;
  return (
    <>
      {text.split("\n").map((line, i) => {
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <span key={i}>
            {parts.map((part, j) =>
              part.startsWith("**") && part.endsWith("**") ? (
                <strong key={j}>{part.slice(2, -2)}</strong>
              ) : (
                <span key={j}>{part}</span>
              )
            )}
            {i < text.split("\n").length - 1 && <br />}
          </span>
        );
      })}
    </>
  );
}

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 4, alignItems: "center", height: 20 }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "#ccc",
            animation: `ktxBlink 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

export default function KTXChatbot() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ from: "bot", ...INTRO }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open) {
      setUnread(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  async function handleSend(text) {
    const msg = (text ?? input).trim();
    if (!msg || loading) return;
    setInput("");

    if (msg === "Đăng ký ngay") {
      navigate("/register");
      return;
    }
    if (msg === "Đăng nhập") {
      navigate("/login");
      return;
    }

    setMessages((prev) => [...prev, { from: "user", text: msg }]);
    setLoading(true);

    try {
      const response = await generateResponse(msg);
      setMessages((prev) => [...prev, { from: "bot", ...response }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: "Xin lỗi, có lỗi xảy ra. Vui lòng thử lại sau!",
          quickReplies: QUICK_DEFAULTS,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleOpen() {
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
  }

  return (
    <>
      <style>{`
        @keyframes ktxPulse {
          0% { transform: scale(1); opacity: 0.7; }
          100% { transform: scale(2); opacity: 0; }
        }
        @keyframes ktxSlideUp {
          from { opacity: 0; transform: translateY(16px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes ktxBlink {
          0%, 100% { opacity: 0.25; transform: scale(0.8); }
          50%       { opacity: 1; transform: scale(1.1); }
        }
        .ktx-qr:hover {
          background: ${MAIN_RED} !important;
          color: #fff !important;
        }
        .ktx-fab:hover { transform: scale(1.1) !important; }
      `}</style>

      {/* Floating Action Button */}
      {!open && (
        <div
          className="ktx-fab"
          onClick={handleOpen}
          title="Hỏi đáp KTX"
          style={{
            position: "fixed",
            bottom: 32,
            right: 32,
            width: 58,
            height: 58,
            borderRadius: "50%",
            background: MAIN_RED,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 4px 20px rgba(207,6,36,0.4)",
            zIndex: 9999,
            transition: "transform 0.2s",
          }}
        >
          <MessageOutlined style={{ fontSize: 24, color: "#fff" }} />
          <span
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              border: `2px solid ${MAIN_RED}`,
              animation: "ktxPulse 1.8s ease-out infinite",
            }}
          />
          {unread && (
            <span
              style={{
                position: "absolute",
                top: 2,
                right: 2,
                width: 12,
                height: 12,
                background: "#fadb14",
                borderRadius: "50%",
                border: "2px solid #fff",
              }}
            />
          )}
        </div>
      )}

      {/* Chat Window */}
      {open && (
        <div
          style={{
            position: "fixed",
            bottom: 32,
            right: 32,
            width: 390,
            height: 580,
            borderRadius: 18,
            background: "#fff",
            boxShadow: "0 12px 48px rgba(0,0,0,0.18)",
            display: "flex",
            flexDirection: "column",
            zIndex: 9999,
            overflow: "hidden",
            animation: "ktxSlideUp 0.28s ease",
          }}
        >
          {/* Header */}
          <div
            style={{
              background: `linear-gradient(135deg, ${MAIN_RED}, #8b1c2d)`,
              padding: "14px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "2px solid rgba(255,255,255,0.3)",
              }}
            >
              <RobotOutlined style={{ fontSize: 22, color: "#fff" }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 15, lineHeight: 1.2 }}>
                Trợ lý KTX
              </div>
              <div style={{ color: "rgba(255,255,255,0.75)", fontSize: 11 }}>
                🟢 Hỗ trợ 24/7 – HUST
              </div>
            </div>
            <Button
              type="text"
              size="small"
              icon={<CloseOutlined style={{ color: "rgba(255,255,255,0.8)" }} />}
              onClick={handleClose}
              style={{ background: "rgba(255,255,255,0.1)", borderRadius: 8 }}
            />
          </div>

          {/* Messages area */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "14px 12px",
              display: "flex",
              flexDirection: "column",
              gap: 14,
              background: "#f5f5f7",
            }}
          >
            {messages.map((msg, i) =>
              msg.from === "bot" ? (
                <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      background: MAIN_RED,
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginTop: 2,
                    }}
                  >
                    <RobotOutlined style={{ fontSize: 14, color: "#fff" }} />
                  </div>

                  <div style={{ maxWidth: "82%", display: "flex", flexDirection: "column", gap: 6 }}>
                    <div
                      style={{
                        background: "#fff",
                        borderRadius: "2px 12px 12px 12px",
                        padding: "10px 12px",
                        fontSize: 13,
                        lineHeight: 1.65,
                        boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
                        color: "#222",
                      }}
                    >
                      <FormattedText text={msg.text} />
                    </div>

                    {/* Action button */}
                    {msg.action && (
                      <button
                        onClick={() => navigate(msg.action.path)}
                        style={{
                          alignSelf: "flex-start",
                          padding: "5px 14px",
                          borderRadius: 20,
                          background: MAIN_RED,
                          color: "#fff",
                          border: "none",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        {msg.action.label} →
                      </button>
                    )}

                    {/* Quick replies */}
                    {msg.quickReplies && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                        {msg.quickReplies.map((qr, j) => (
                          <span
                            key={j}
                            className="ktx-qr"
                            onClick={() => handleSend(qr)}
                            style={{
                              fontSize: 11,
                              padding: "4px 10px",
                              borderRadius: 12,
                              border: `1px solid ${MAIN_RED}`,
                              color: MAIN_RED,
                              cursor: "pointer",
                              background: "rgba(207,6,36,0.04)",
                              transition: "all 0.15s",
                              userSelect: "none",
                            }}
                          >
                            {qr}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div key={i} style={{ display: "flex", justifyContent: "flex-end" }}>
                  <div
                    style={{
                      maxWidth: "76%",
                      background: MAIN_RED,
                      color: "#fff",
                      borderRadius: "12px 2px 12px 12px",
                      padding: "10px 12px",
                      fontSize: 13,
                      lineHeight: 1.65,
                    }}
                  >
                    {msg.text}
                  </div>
                </div>
              )
            )}

            {loading && (
              <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: MAIN_RED,
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <RobotOutlined style={{ fontSize: 14, color: "#fff" }} />
                </div>
                <div
                  style={{
                    background: "#fff",
                    borderRadius: "2px 12px 12px 12px",
                    padding: "10px 14px",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
                  }}
                >
                  <TypingDots />
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input area */}
          <div
            style={{
              padding: "10px 12px",
              borderTop: "1px solid #ebebeb",
              display: "flex",
              gap: 8,
              background: "#fff",
              flexShrink: 0,
              alignItems: "center",
            }}
          >
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onPressEnter={() => handleSend()}
              placeholder="Hỏi về ký túc xá..."
              style={{ borderRadius: 22, fontSize: 13, background: "#f5f5f7", border: "none" }}
              disabled={loading}
            />
            <Button
              type="primary"
              shape="circle"
              icon={<SendOutlined />}
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              style={{
                background: MAIN_RED,
                border: "none",
                flexShrink: 0,
                opacity: !input.trim() || loading ? 0.5 : 1,
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
