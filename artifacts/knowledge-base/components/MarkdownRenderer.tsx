import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface MarkdownRendererProps {
  content: string;
  fontSize?: "xs" | "sm" | "base" | "lg" | "xl";
}

const FONT_SCALES: Record<string, number> = {
  xs: 0.82,
  sm: 0.9,
  base: 1,
  lg: 1.12,
  xl: 1.28,
};

// ─── Inline parser ────────────────────────────────────────────────────────────

type InlineSegment =
  | { kind: "text"; t: string }
  | { kind: "bold"; t: string }
  | { kind: "italic"; t: string }
  | { kind: "bolditalic"; t: string }
  | { kind: "code"; t: string }
  | { kind: "strikethrough"; t: string };

function parseInline(raw: string): InlineSegment[] {
  const out: InlineSegment[] = [];
  let s = raw;
  while (s.length > 0) {
    let m = s.match(/^\*\*\*(.+?)\*\*\*/s);
    if (m) { out.push({ kind: "bolditalic", t: m[1] }); s = s.slice(m[0].length); continue; }
    m = s.match(/^(\*\*|__)(.+?)\1/s);
    if (m) { out.push({ kind: "bold", t: m[2] }); s = s.slice(m[0].length); continue; }
    m = s.match(/^([*_])(.+?)\1/s);
    if (m) { out.push({ kind: "italic", t: m[2] }); s = s.slice(m[0].length); continue; }
    m = s.match(/^`([^`]+)`/);
    if (m) { out.push({ kind: "code", t: m[1] }); s = s.slice(m[0].length); continue; }
    m = s.match(/^~~(.+?)~~/s);
    if (m) { out.push({ kind: "strikethrough", t: m[1] }); s = s.slice(m[0].length); continue; }
    const next = s.search(/\*\*\*|\*\*|__|[*_`]|~~/);
    if (next === -1) { out.push({ kind: "text", t: s }); break; }
    if (next > 0)    { out.push({ kind: "text", t: s.slice(0, next) }); s = s.slice(next); }
    else             { out.push({ kind: "text", t: s[0] }); s = s.slice(1); }
  }
  return out;
}

// ─── Block tokenizer ──────────────────────────────────────────────────────────

type BlockToken =
  | { type: "h1" | "h2" | "h3" | "h4" | "h5" | "h6"; content: string }
  | { type: "p"; content: string }
  | { type: "li"; ordered: boolean; n: number; content: string }
  | { type: "code_block"; lang: string; content: string }
  | { type: "blockquote"; content: string }
  | { type: "details"; summary: string; body: string }
  | { type: "hr" }
  | { type: "blank" };

function tokenize(md: string): BlockToken[] {
  const lines = md.split("\n");
  const tokens: BlockToken[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // fenced code block
    if (/^```/.test(line)) {
      const lang = line.replace(/^```\s*/, "").trim();
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) {
        code.push(lines[i]);
        i++;
      }
      tokens.push({ type: "code_block", lang, content: code.join("\n") });
      i++;
      continue;
    }

    // <details>/<summary> collapsible block
    if (/^<details>/i.test(line.trim())) {
      let summary = "";
      const body: string[] = [];
      i++;
      while (i < lines.length) {
        const l = lines[i].trim();
        const sumMatch = l.match(/^<summary>(.*?)<\/summary>/i);
        if (sumMatch) { summary = sumMatch[1]; i++; continue; }
        if (/^<\/details>/i.test(l)) { i++; break; }
        body.push(lines[i]);
        i++;
      }
      tokens.push({ type: "details", summary: summary || "Details", body: body.join("\n") });
      continue;
    }

    // headings
    const hm = line.match(/^(#{1,6})\s+(.*)$/);
    if (hm) {
      const level = hm[1].length as 1|2|3|4|5|6;
      tokens.push({ type: `h${level}` as any, content: hm[2] });
      i++; continue;
    }

    // ordered list
    const olm = line.match(/^(\d+)[.)]\s+(.*)$/);
    if (olm) {
      tokens.push({ type: "li", ordered: true, n: parseInt(olm[1]), content: olm[2] });
      i++; continue;
    }

    // unordered list
    const ulm = line.match(/^[-*+]\s+(.*)$/);
    if (ulm) {
      tokens.push({ type: "li", ordered: false, n: 0, content: ulm[1] });
      i++; continue;
    }

    // blockquote
    if (/^>\s?/.test(line)) {
      tokens.push({ type: "blockquote", content: line.replace(/^>\s?/, "") });
      i++; continue;
    }

    // hr
    if (/^(---+|\*\*\*+|___+)\s*$/.test(line)) {
      tokens.push({ type: "hr" });
      i++; continue;
    }

    // blank
    if (line.trim() === "") {
      tokens.push({ type: "blank" });
      i++; continue;
    }

    tokens.push({ type: "p", content: line });
    i++;
  }

  return tokens;
}

// ─── Inline renderer ──────────────────────────────────────────────────────────

function Inline({ text, base, codeStyle }: { text: string; base: object; codeStyle: object }) {
  const segs = parseInline(text);
  return (
    <Text style={base}>
      {segs.map((seg, i) => {
        switch (seg.kind) {
          case "bold":        return <Text key={i} style={{ fontFamily: "Inter_700Bold" }}>{seg.t}</Text>;
          case "italic":      return <Text key={i} style={{ fontStyle: "italic", fontFamily: "Inter_400Regular" }}>{seg.t}</Text>;
          case "bolditalic":  return <Text key={i} style={{ fontFamily: "Inter_700Bold", fontStyle: "italic" }}>{seg.t}</Text>;
          case "code":        return <Text key={i} style={codeStyle}>{seg.t}</Text>;
          case "strikethrough": return <Text key={i} style={{ textDecorationLine: "line-through" }}>{seg.t}</Text>;
          default:            return <Text key={i}>{seg.t}</Text>;
        }
      })}
    </Text>
  );
}

// ─── Details/Summary accordion ───────────────────────────────────────────────

function DetailsBlock({
  summary,
  body,
  scale,
  colors,
}: {
  summary: string;
  body: string;
  scale: number;
  colors: any;
}) {
  const [open, setOpen] = useState(false);
  const base: object = {
    color: colors.text,
    fontFamily: "Inter_400Regular",
    fontSize: 15 * scale,
    lineHeight: 25 * scale,
  };
  const codeInline: object = {
    fontFamily: "Inter_500Medium",
    fontSize: 13 * scale,
    color: colors.primary,
    backgroundColor: `${colors.primary}18`,
    borderRadius: 4,
    paddingHorizontal: 4,
  };

  return (
    <View
      style={[
        styles.detailsBlock,
        { borderColor: colors.border, backgroundColor: `${colors.primary}06` },
      ]}
    >
      <TouchableOpacity
        onPress={() => setOpen((v) => !v)}
        style={styles.summaryRow}
        activeOpacity={0.7}
      >
        <Feather
          name={open ? "chevron-down" : "chevron-right"}
          size={15}
          color={colors.primary}
        />
        <Text style={[styles.summaryText, { color: colors.primary, fontSize: 14 * scale }]}>
          {summary}
        </Text>
      </TouchableOpacity>

      {open && (
        <View style={[styles.detailsBody, { borderTopColor: colors.border }]}>
          <MarkdownRenderer content={body} fontSize="base" />
        </View>
      )}
    </View>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function MarkdownRenderer({ content, fontSize = "base" }: MarkdownRendererProps) {
  const colors = useColors();
  const scale = FONT_SCALES[fontSize] ?? 1;

  const base: object = {
    color: colors.text,
    fontFamily: "Inter_400Regular",
    fontSize: 15 * scale,
    lineHeight: 25 * scale,
  };

  const mutedBase = { ...base, color: colors.mutedForeground };

  const codeInline: object = {
    fontFamily: "Inter_500Medium",
    fontSize: 13 * scale,
    color: colors.primary,
    backgroundColor: `${colors.primary}18`,
    borderRadius: 4,
    paddingHorizontal: 4,
  };

  const tokens = tokenize(content);
  const nodes: React.ReactNode[] = [];
  let listBuf: BlockToken[] = [];

  const flushList = (key: string) => {
    if (!listBuf.length) return;
    const isOrdered = (listBuf[0] as any).ordered;
    nodes.push(
      <View key={`list-${key}`} style={styles.listWrap}>
        {listBuf.map((item: any, idx) => (
          <View key={idx} style={styles.listRow}>
            {isOrdered ? (
              <Text style={[styles.listNum, { color: colors.primary, fontSize: 13 * scale }]}>
                {item.n}.
              </Text>
            ) : (
              <View style={[styles.bullet, { backgroundColor: colors.primary, marginTop: 9 * scale }]} />
            )}
            <View style={{ flex: 1 }}>
              <Inline text={item.content} base={base} codeStyle={codeInline} />
            </View>
          </View>
        ))}
      </View>
    );
    listBuf = [];
  };

  tokens.forEach((tok, i) => {
    if (tok.type !== "li" && listBuf.length) flushList(String(i));

    switch (tok.type) {
      case "h1":
        nodes.push(
          <Text key={i} style={[styles.h1, { color: colors.text, fontSize: 26 * scale, borderBottomColor: colors.border }]}>
            {tok.content}
          </Text>
        );
        break;
      case "h2":
        nodes.push(
          <Text key={i} style={[styles.h2, { color: colors.text, fontSize: 21 * scale }]}>
            {tok.content}
          </Text>
        );
        break;
      case "h3":
        nodes.push(
          <Text key={i} style={[styles.h3, { color: colors.text, fontSize: 18 * scale }]}>
            {tok.content}
          </Text>
        );
        break;
      case "h4":
        nodes.push(
          <Text key={i} style={[styles.h4, { color: colors.text, fontSize: 15 * scale }]}>
            {tok.content}
          </Text>
        );
        break;
      case "h5":
      case "h6":
        nodes.push(
          <Text key={i} style={[styles.h4, { color: colors.mutedForeground, fontSize: 14 * scale }]}>
            {tok.content}
          </Text>
        );
        break;
      case "p":
        nodes.push(
          <View key={i} style={styles.para}>
            <Inline text={tok.content} base={base} codeStyle={codeInline} />
          </View>
        );
        break;
      case "li":
        listBuf.push(tok);
        break;
      case "code_block":
        nodes.push(
          <View key={i} style={[styles.codeBlock, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            {tok.lang ? (
              <Text style={[styles.codeLang, { color: colors.mutedForeground }]}>{tok.lang}</Text>
            ) : null}
            <Text style={[styles.codeText, { color: colors.text, fontSize: 13 * scale }]}>
              {tok.content}
            </Text>
          </View>
        );
        break;
      case "blockquote":
        nodes.push(
          <View key={i} style={[styles.blockquote, { borderLeftColor: colors.primary, backgroundColor: `${colors.primary}08` }]}>
            <Inline text={tok.content} base={mutedBase} codeStyle={codeInline} />
          </View>
        );
        break;
      case "details":
        nodes.push(
          <DetailsBlock
            key={i}
            summary={tok.summary}
            body={tok.body}
            scale={scale}
            colors={colors}
          />
        );
        break;
      case "hr":
        nodes.push(<View key={i} style={[styles.hr, { backgroundColor: colors.border }]} />);
        break;
      case "blank":
        nodes.push(<View key={i} style={{ height: 8 }} />);
        break;
    }
  });

  if (listBuf.length) flushList("end");

  return <View style={styles.root}>{nodes}</View>;
}

const styles = StyleSheet.create({
  root: { gap: 0 },
  para: { marginBottom: 10 },
  h1: {
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
    marginTop: 8,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  h2: { fontFamily: "Inter_700Bold", marginBottom: 8, marginTop: 20 },
  h3: { fontFamily: "Inter_600SemiBold", marginBottom: 6, marginTop: 16 },
  h4: { fontFamily: "Inter_600SemiBold", marginBottom: 4, marginTop: 10 },
  listWrap: { gap: 6, marginBottom: 10 },
  listRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  listNum: { fontFamily: "Inter_600SemiBold", minWidth: 20 },
  bullet: { width: 6, height: 6, borderRadius: 3, flexShrink: 0 },
  codeBlock: {
    borderRadius: 10,
    padding: 14,
    marginVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  codeLang: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  codeText: { fontFamily: "Inter_400Regular", lineHeight: 20 },
  blockquote: {
    borderLeftWidth: 3,
    paddingLeft: 12,
    paddingVertical: 8,
    paddingRight: 8,
    marginVertical: 6,
    borderRadius: 4,
  },
  detailsBlock: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 10,
    marginVertical: 8,
    overflow: "hidden",
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  summaryText: {
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  detailsBody: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  hr: { height: StyleSheet.hairlineWidth, marginVertical: 16 },
});
