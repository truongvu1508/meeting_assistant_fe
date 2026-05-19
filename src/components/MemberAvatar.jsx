import React from "react";
import { Avatar } from "antd";

export const AVATAR_COLORS = [
  "#1f108e", // Indigo sâu
  "#3730a3", // Indigo sáng
  "#0052CC", // Blue chuẩn
  "#0369a1", // Sky
  "#047857", // Emerald
  "#b45309", // Amber
  "#be123c", // Rose
  "#6d28d9", // Violet
];

const MemberAvatar = ({
  fullName,
  userId,
  size = 38,
  style = {},
  ...props
}) => {
  // Hàm trích xuất ký tự viết tắt thông minh
  const getInitials = (name, id) => {
    let displayName = String(name || "").trim();
    const fallbackId = String(id || "").trim();

    if (!displayName && fallbackId) {
      // Nếu không có tên nhưng có ID, lấy 2 ký tự đầu tiên của ID (bỏ ký tự đặc biệt)
      const cleanedId = fallbackId.replace(/[^a-zA-Z0-9]/g, "");
      return cleanedId.slice(0, 2).toUpperCase() || "?";
    }

    if (!displayName) return "?";

    // Nếu tên là email, lấy phần trước dấu @
    if (displayName.includes("@")) {
      displayName = displayName.split("@")[0];
    }

    // Thay thế các ký tự phân cách như dấu chấm, gạch dưới, gạch ngang thành khoảng trắng
    const cleanedName = displayName.replace(/[._-]/g, " ");
    const words = cleanedName.split(/\s+/).filter(Boolean);

    if (words.length === 0) return "?";
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

    // Lấy chữ cái đầu của từ đầu tiên và từ cuối cùng
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  };

  // Tính toán màu nền đồng bộ theo chuỗi ID/tên
  const getBackgroundColor = (name, id) => {
    const seed = String(id || name || "?");
    let charCodeSum = 0;
    for (let i = 0; i < seed.length; i++) {
      charCodeSum += seed.charCodeAt(i);
    }
    const colorIdx = charCodeSum % AVATAR_COLORS.length;
    return AVATAR_COLORS[colorIdx];
  };

  const initials = getInitials(fullName, userId);
  const backgroundColor = getBackgroundColor(fullName, userId);

  return (
    <Avatar
      size={size}
      style={{
        background: backgroundColor,
        // fontWeight: 700,
        fontSize: size ? Math.max(10, Math.floor(size * 0.35)) : 13,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        border: "none",
        ...style,
      }}
      {...props}
    >
      {initials}
    </Avatar>
  );
};

export default MemberAvatar;
