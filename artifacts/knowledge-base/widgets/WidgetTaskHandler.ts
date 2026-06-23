/**
 * Widget Task Handler
 *
 * Runs in a background task — no React context, no hooks.
 * Handles widget lifecycle events dispatched by Android.
 *
 * IMPORTANT: Requires a development build (expo run:android or EAS Build).
 *            This file is NOT executed in Expo Go or the web preview.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { registerWidgetTaskHandler, type WidgetTaskHandler } from "react-native-android-widget";
import React from "react";
import { KnowledgeBaseWidget, type WidgetData } from "./KnowledgeBaseWidget";

const WIDGET_STORAGE_KEY = "@widget_topic_id";

const DARK_THEMES = new Set(["night", "dracula", "cyberpunk", "forest"]);

async function buildWidgetData(widgetName: string): Promise<WidgetData> {
  try {
    const [topicsRaw, savedId, themeRaw] = await Promise.all([
      AsyncStorage.getItem("@kb_topics"),
      AsyncStorage.getItem(`${WIDGET_STORAGE_KEY}_${widgetName}`),
      AsyncStorage.getItem("@kb_theme"),
    ]);

    const isDark = themeRaw ? DARK_THEMES.has(themeRaw) : false;

    if (!topicsRaw) {
      return { topicTitle: "Knowledge Base", topicContent: "Open the app to get started", topicIcon: "book-open", topicId: "", isDark };
    }

    const topics = JSON.parse(topicsRaw) as any[];

    const findTopic = (nodes: any[], id: string): any | null => {
      for (const n of nodes) {
        if (n.id === id) return n;
        const found = findTopic(n.children ?? [], id);
        if (found) return found;
      }
      return null;
    };

    const topicId = savedId ?? topics[0]?.id ?? "";
    const topic = topicId ? (findTopic(topics, topicId) ?? topics[0]) : topics[0];

    if (!topic) {
      return { topicTitle: "Knowledge Base", topicContent: "No topics yet. Open the app to start.", topicIcon: "book-open", topicId: "", isDark };
    }

    const content = topic.blocks?.map((b: any) => b.content).join("\n\n") ?? "";
    return { topicTitle: topic.title ?? "Untitled", topicContent: content, topicIcon: topic.icon ?? "file", topicId: topic.id, isDark };
  } catch {
    return { topicTitle: "Knowledge Base", topicContent: "Tap to open", topicIcon: "book-open", topicId: "", isDark: false };
  }
}

const handler: WidgetTaskHandler = async ({ widgetAction, widgetInfo, clickAction, clickActionData, renderWidget }) => {
  const { widgetName } = widgetInfo;

  switch (widgetAction) {
    case "WIDGET_ADDED":
    case "WIDGET_UPDATE":
    case "WIDGET_RESIZED": {
      const data = await buildWidgetData(widgetName);
      renderWidget(React.createElement(KnowledgeBaseWidget, { data }));
      break;
    }

    case "WIDGET_CLICK": {
      const { Linking } = await import("react-native");
      if (clickAction === "OPEN_CONFIGURE") {
        Linking.openURL(`knowledge-base://widget-config/${widgetName}`).catch(() => {
          Linking.openURL("knowledge-base://").catch(() => {});
        });
      } else if (clickActionData?.["topicId"]) {
        Linking.openURL(`knowledge-base://view/${clickActionData["topicId"]}`).catch(() => {
          Linking.openURL("knowledge-base://").catch(() => {});
        });
      } else {
        Linking.openURL("knowledge-base://").catch(() => {});
      }
      break;
    }

    case "WIDGET_DELETED":
      AsyncStorage.removeItem(`${WIDGET_STORAGE_KEY}_${widgetName}`).catch(() => {});
      break;
  }
};

registerWidgetTaskHandler(handler);
