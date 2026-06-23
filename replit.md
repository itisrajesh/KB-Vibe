# Knowledge Base

A personal knowledge base mobile app for iOS and Android. Organize notes as a tree of topics, write in Markdown, and search everything instantly.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/knowledge-base run dev` — run the Expo mobile app
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo SDK 54 + Expo Router 6 (file-based routing)
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Persistence: AsyncStorage (mobile-local, no backend needed)
- UI: React Native StyleSheet + expo-blur (liquid glass effects)
- Fonts: Inter (400/500/600/700)

## Where things live

- `artifacts/knowledge-base/` — Expo mobile app
  - `app/(tabs)/index.tsx` — Topics list with drill-down + search
  - `app/(tabs)/settings.tsx` — Theme picker + font size + export
  - `app/view/[id].tsx` — Topic viewer (rendered markdown)
  - `app/edit/[id].tsx` — Topic editor (markdown TextInput)
  - `context/KnowledgeBaseContext.tsx` — All state + CRUD (AsyncStorage)
  - `constants/colors.ts` — 9 themes (paper, night, forest, cyberpunk, sunset, ocean, rose, dracula, ember)
  - `components/MarkdownRenderer.tsx` — Custom markdown renderer
  - `components/GlassView.tsx` — iOS liquid glass BlurView wrapper
  - `components/TopicRow.tsx` — Topic list item with icon, preview, badges

## Architecture decisions

- **No backend for first build**: All data stored in AsyncStorage via KnowledgeBaseContext. Topics are a recursive tree (Topic[] with children: Topic[]).
- **Theme system via context**: `useColors()` reads from `KBContext` to get the active theme palette, enabling 9 themes without system dark/light dependency.
- **Liquid glass**: `GlassView` wraps `expo-blur`'s `BlurView` with platform fallback (solid surface on Android/web). On iOS 26+, `NativeTabs` from `expo-router/unstable-native-tabs` provides native liquid glass tab bars.
- **Markdown**: Custom tokenizer/renderer — avoids external dependency, handles headers, bold/italic, code blocks, lists, blockquotes.
- **ID generation**: Uses `Date.now().toString() + Math.random().toString(36).substr(2, 9)` (not `uuid` package — crashes on iOS).

## Product

- **Topics**: Create, edit, delete, and reorder hierarchical topics (nested tree structure)
- **Markdown**: Write and view content in Markdown with rendered preview
- **Search**: Instant global search across all topic titles and content
- **Themes**: 9 color themes — Paper, Night, Forest, Cyberpunk, Sunset, Ocean, Rose, Dracula, Ember
- **Font size**: 5 reading sizes (XS, S, M, L, XL) for comfortable reading
- **Completion**: Mark topics as complete/incomplete
- **Subtopics**: Drill down into nested child topics
- **Export**: Share the full knowledge base as JSON

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Never restart the Expo workflow for code-only changes — Metro has HMR. Only restart when changing dependencies.
- `useColors()` reads from `KBContext` (not the system color scheme). The context must be mounted before `useColors()` is useful.
- Icon names in `TopicRow` are mapped from the web app's icon names to Feather icon names via `ICON_MAP`.
- Edit screen uses `KeyboardAvoidingView` — do not nest another one inside.
