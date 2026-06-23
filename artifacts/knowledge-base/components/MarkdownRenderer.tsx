import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";

interface MarkdownRendererProps {
  content: string;
  fontSize?: "xs" | "sm" | "base" | "lg" | "xl";
}

interface Token {
  type:
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "p"
    | "li"
    | "code_block"
    | "blockquote"
    | "hr"
    | "blank";
  content: string;
}

function tokenize(markdown: string): Token[] {
  const lines = markdown.split("\n");
  const tokens: Token[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (/^```/.test(line)) {
      let code = "";
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) {
        code += (code ? "\n" : "") + lines[i];
        i++;
      }
      tokens.push({ type: "code_block", content: code });
      i++;
      continue;
    }

    if (/^#{4}\s/.test(line)) {
      tokens.push({ type: "h4", content: line.replace(/^#{4}\s+/, "") });
    } else if (/^#{3}\s/.test(line)) {
      tokens.push({ type: "h3", content: line.replace(/^#{3}\s+/, "") });
    } else if (/^#{2}\s/.test(line)) {
      tokens.push({ type: "h2", content: line.replace(/^#{2}\s+/, "") });
    } else if (/^#\s/.test(line)) {
      tokens.push({ type: "h1", content: line.replace(/^#\s+/, "") });
    } else if (/^[-*+]\s/.test(line)) {
      tokens.push({ type: "li", content: line.replace(/^[-*+]\s+/, "") });
    } else if (/^\d+\.\s/.test(line)) {
      tokens.push({ type: "li", content: line.replace(/^\d+\.\s+/, "") });
    } else if (/^>\s?/.test(line)) {
      tokens.push({ type: "blockquote", content: line.replace(/^>\s?/, "") });
    } else if (/^---/.test(line)) {
      tokens.push({ type: "hr", content: "" });
    } else if (line.trim() === "") {
      tokens.push({ type: "blank", content: "" });
    } else {
      tokens.push({ type: "p", content: line });
    }
    i++;
  }

  return tokens;
}

interface InlineToken {
  type: "text" | "bold" | "italic" | "code" | "bold_italic";
  text: string;
}

function parseInline(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let remaining = text;

  while (remaining.length > 0) {
    const boldItalicMatch = remaining.match(/^\*\*\*(.+?)\*\*\*/);
    if (boldItalicMatch) {
      tokens.push({ type: "bold_italic", text: boldItalicMatch[1] });
      remaining = remaining.slice(boldItalicMatch[0].length);
      continue;
    }

    const boldMatch = remaining.match(/^\*\*(.+?)\*\*/);
    if (boldMatch) {
      tokens.push({ type: "bold", text: boldMatch[1] });
      remaining = remaining.slice(boldMatch[0].length);
      continue;
    }

    const italicMatch = remaining.match(/^\*(.+?)\*/);
    if (italicMatch) {
      tokens.push({ type: "italic", text: italicMatch[1] });
      remaining = remaining.slice(italicMatch[0].length);
      continue;
    }

    const codeMatch = remaining.match(/^`([^`]+)`/);
    if (codeMatch) {
      tokens.push({ type: "code", text: codeMatch[1] });
      remaining = remaining.slice(codeMatch[0].length);
      continue;
    }

    const nextSpecial = remaining.search(/\*\*\*|\*\*|\*|`/);
    if (nextSpecial === -1) {
      tokens.push({ type: "text", text: remaining });
      remaining = "";
    } else if (nextSpecial > 0) {
      tokens.push({ type: "text", text: remaining.slice(0, nextSpecial) });
      remaining = remaining.slice(nextSpecial);
    } else {
      tokens.push({ type: "text", text: remaining[0] });
      remaining = remaining.slice(1);
    }
  }

  return tokens;
}

function InlineText({
  text,
  baseStyle,
  codeStyle,
}: {
  text: string;
  baseStyle: object;
  codeStyle: object;
}) {
  const tokens = parseInline(text);
  return (
    <Text>
      {tokens.map((t, i) => {
        if (t.type === "bold")
          return (
            <Text key={i} style={[baseStyle, { fontFamily: "Inter_700Bold" }]}>
              {t.text}
            </Text>
          );
        if (t.type === "italic")
          return (
            <Text key={i} style={[baseStyle, { fontStyle: "italic" }]}>
              {t.text}
            </Text>
          );
        if (t.type === "bold_italic")
          return (
            <Text
              key={i}
              style={[baseStyle, { fontFamily: "Inter_700Bold", fontStyle: "italic" }]}
            >
              {t.text}
            </Text>
          );
        if (t.type === "code")
          return (
            <Text key={i} style={codeStyle}>
              {t.text}
            </Text>
          );
        return (
          <Text key={i} style={baseStyle}>
            {t.text}
          </Text>
        );
      })}
    </Text>
  );
}

const FONT_SCALES = {
  xs: 0.82,
  sm: 0.9,
  base: 1,
  lg: 1.12,
  xl: 1.28,
};

export function MarkdownRenderer({
  content,
  fontSize = "base",
}: MarkdownRendererProps) {
  const colors = useColors();
  const scale = FONT_SCALES[fontSize];

  const tokens = tokenize(content);

  const baseText = {
    color: colors.text,
    fontFamily: "Inter_400Regular",
    fontSize: 15 * scale,
    lineHeight: 24 * scale,
  };

  const codeText = {
    color: colors.primary,
    fontFamily: "Inter_500Medium",
    fontSize: 13 * scale,
    backgroundColor: `${colors.primary}15`,
    paddingHorizontal: 3,
    borderRadius: 4,
  };

  const rendered: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (key: string) => {
    if (listBuffer.length === 0) return;
    rendered.push(
      <View key={`list-${key}`} style={{ gap: 4, marginBottom: 8 }}>
        {listBuffer.map((item, idx) => (
          <View key={idx} style={styles.listItem}>
            <View
              style={[styles.bullet, { backgroundColor: colors.primary }]}
            />
            <View style={{ flex: 1 }}>
              <InlineText
                text={item}
                baseStyle={baseText}
                codeStyle={codeText}
              />
            </View>
          </View>
        ))}
      </View>
    );
    listBuffer = [];
  };

  tokens.forEach((token, i) => {
    if (token.type !== "li" && listBuffer.length > 0) {
      flushList(String(i));
    }

    switch (token.type) {
      case "h1":
        rendered.push(
          <Text
            key={i}
            style={[
              styles.h1,
              {
                color: colors.text,
                borderBottomColor: colors.border,
                fontSize: 26 * scale,
              },
            ]}
          >
            {token.content}
          </Text>
        );
        break;
      case "h2":
        rendered.push(
          <Text
            key={i}
            style={[styles.h2, { color: colors.text, fontSize: 21 * scale }]}
          >
            {token.content}
          </Text>
        );
        break;
      case "h3":
        rendered.push(
          <Text
            key={i}
            style={[styles.h3, { color: colors.text, fontSize: 18 * scale }]}
          >
            {token.content}
          </Text>
        );
        break;
      case "h4":
        rendered.push(
          <Text
            key={i}
            style={[styles.h4, { color: colors.text, fontSize: 15 * scale }]}
          >
            {token.content}
          </Text>
        );
        break;
      case "p":
        rendered.push(
          <View key={i} style={{ marginBottom: 8 }}>
            <InlineText
              text={token.content}
              baseStyle={baseText}
              codeStyle={codeText}
            />
          </View>
        );
        break;
      case "li":
        listBuffer.push(token.content);
        break;
      case "code_block":
        rendered.push(
          <View
            key={i}
            style={[
              styles.codeBlock,
              { backgroundColor: colors.secondary, borderColor: colors.border },
            ]}
          >
            <Text
              style={[
                styles.codeBlockText,
                { color: colors.text, fontSize: 13 * scale },
              ]}
            >
              {token.content}
            </Text>
          </View>
        );
        break;
      case "blockquote":
        rendered.push(
          <View
            key={i}
            style={[
              styles.blockquote,
              { borderLeftColor: colors.primary },
            ]}
          >
            <InlineText
              text={token.content}
              baseStyle={{ ...baseText, color: colors.mutedForeground }}
              codeStyle={codeText}
            />
          </View>
        );
        break;
      case "hr":
        rendered.push(
          <View
            key={i}
            style={[styles.hr, { backgroundColor: colors.border }]}
          />
        );
        break;
      case "blank":
        rendered.push(<View key={i} style={{ height: 6 }} />);
        break;
    }
  });

  if (listBuffer.length > 0) flushList("end");

  return <View style={styles.container}>{rendered}</View>;
}

const styles = StyleSheet.create({
  container: {
    gap: 2,
  },
  h1: {
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
    marginTop: 4,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  h2: {
    fontFamily: "Inter_700Bold",
    marginBottom: 8,
    marginTop: 16,
  },
  h3: {
    fontFamily: "Inter_600SemiBold",
    marginBottom: 6,
    marginTop: 12,
  },
  h4: {
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
    marginTop: 8,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingLeft: 4,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 9,
  },
  codeBlock: {
    borderRadius: 10,
    padding: 14,
    marginVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  codeBlockText: {
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  blockquote: {
    borderLeftWidth: 3,
    paddingLeft: 12,
    paddingVertical: 4,
    marginVertical: 6,
  },
  hr: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 12,
  },
});
