/**
 * Android Home Screen Widget component.
 * Uses react-native-android-widget's special widget-safe components.
 * Requires a development build — not available in Expo Go or web preview.
 */

import React from "react";
import { FlexWidget, TextWidget } from "react-native-android-widget";

export interface WidgetData {
  topicTitle: string;
  topicContent: string;
  topicIcon: string;
  topicId: string;
  isDark: boolean;
}

const DEFAULT_DATA: WidgetData = {
  topicTitle: "Knowledge Base",
  topicContent: "Tap to open your knowledge base",
  topicIcon: "book-open",
  topicId: "",
  isDark: false,
};

export function KnowledgeBaseWidget({ data = DEFAULT_DATA }: { data?: WidgetData }) {
  const bg = data.isDark ? "#1a1a2e" : "#ffffff";
  const cardBg = data.isDark ? "#16213e" : "#f0f4ff";
  const textPrimary = data.isDark ? "#e2e8f0" : "#0f172a";
  const textMuted = data.isDark ? "#94a3b8" : "#64748b";
  const accent: `#${string}` = "#6366f1";

  const previewText = data.topicContent
    ? data.topicContent
        .replace(/#{1,6}\s+/g, "")
        .replace(/\*{1,3}([^*]+)\*{1,3}/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .slice(0, 180)
    : "No content yet";

  return (
    <FlexWidget
      style={{
        flexDirection: "column",
        width: "match_parent",
        height: "match_parent",
        backgroundColor: bg,
        borderRadius: 20,
        padding: 16,
      }}
      clickAction="OPEN_TOPIC"
      clickActionData={{ topicId: data.topicId }}
    >
      {/* Header row */}
      <FlexWidget
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        {/* Icon badge */}
        <FlexWidget
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            backgroundColor: "#6366f120",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 8,
          }}
        >
          <TextWidget text="📖" style={{ fontSize: 18 }} />
        </FlexWidget>

        {/* Title */}
        <TextWidget
          text={data.topicTitle}
          style={{
            flex: 1,
            fontSize: 15,
            fontWeight: "bold",
            color: textPrimary,
          }}
          maxLines={1}
          truncate="END"
        />

        {/* KB label */}
        <TextWidget
          text="KB"
          style={{
            fontSize: 10,
            color: accent,
            fontWeight: "bold",
            marginLeft: 4,
          }}
        />
      </FlexWidget>

      {/* Divider */}
      <FlexWidget
        style={{
          height: 1,
          backgroundColor: data.isDark ? "#2d3748" : "#e2e8f0",
          marginBottom: 10,
          width: "match_parent",
        }}
      />

      {/* Content preview */}
      <FlexWidget
        style={{
          flex: 1,
          backgroundColor: cardBg,
          borderRadius: 12,
          padding: 12,
        }}
      >
        <TextWidget
          text={previewText}
          style={{
            fontSize: 12,
            color: textMuted,
            fontFamily: "sans-serif",
          }}
          maxLines={5}
          truncate="END"
        />
      </FlexWidget>

      {/* Footer — tap to reconfigure */}
      <FlexWidget
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginTop: 10,
        }}
        clickAction="OPEN_CONFIGURE"
      >
        <TextWidget text="⚙  Change topic" style={{ fontSize: 11, color: textMuted }} />
      </FlexWidget>
    </FlexWidget>
  );
}
