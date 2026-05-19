import React from "react";
import { Avatar } from "antd";

export const AVATAR_COLORS = [
  "#1f108e", // Deep indigo
  "#3730a3", // Bright indigo
  "#0052CC", // Standard blue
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
  // Smart initials extraction helper
  const getInitials = (name, id) => {
    let displayName = String(name || "").trim();
    const fallbackId = String(id || "").trim();

    if (!displayName && fallbackId) {
      // If there is no name but an ID exists, take the first 2 ID characters and remove special characters
      const cleanedId = fallbackId.replace(/[^a-zA-Z0-9]/g, "");
      return cleanedId.slice(0, 2).toUpperCase() || "?";
    }

    if (!displayName) return "?";

    // If the name is an email, take the part before @
    if (displayName.includes("@")) {
      displayName = displayName.split("@")[0];
    }

    // Replace separators like dots, underscores, and hyphens with spaces
    const cleanedName = displayName.replace(/[._-]/g, " ");
    const words = cleanedName.split(/\s+/).filter(Boolean);

    if (words.length === 0) return "?";
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

    // Take the first letters of the first and last words
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  };

  // Compute a consistent background color from the ID/name string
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
