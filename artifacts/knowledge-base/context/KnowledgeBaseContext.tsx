import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { ThemeKey } from "@/constants/colors";

const generateId = () =>
  Date.now().toString() + Math.random().toString(36).substr(2, 9);

export interface Block {
  id: string;
  content: string;
}

export interface Topic {
  id: string;
  title: string;
  icon: string;
  completed: boolean;
  children: Topic[];
  blocks: Block[];
  createdAt: number;
}

interface KBContextValue {
  topics: Topic[];
  themeKey: ThemeKey;
  fontSize: "xs" | "sm" | "base" | "lg" | "xl";
  setThemeKey: (key: ThemeKey) => void;
  setFontSize: (size: "xs" | "sm" | "base" | "lg" | "xl") => void;
  addTopic: (parentId?: string) => string;
  deleteTopic: (id: string) => void;
  updateTopicTitle: (id: string, title: string) => void;
  updateTopicIcon: (id: string, icon: string) => void;
  toggleTopicComplete: (id: string) => void;
  updateBlocks: (topicId: string, blocks: Block[]) => void;
  findTopic: (id: string) => Topic | null;
  getAllTopicsFlat: () => Topic[];
  importTopics: (data: Topic[]) => void;
  exportTopics: () => string;
  reorderTopics: (items: Topic[], parentId?: string) => void;
  /** Move topicId to be a child of newParentId, or to root if newParentId is null */
  moveTopic: (topicId: string, newParentId: string | null) => void;
  /** Get all topics as flat list with depth and parent info, excluding a subtree */
  getMoveDestinations: (excludeId: string) => Array<{ topic: Topic; depth: number; parentId: string | null }>;
}

export const KBContext = createContext<KBContextValue | null>(null);

const STORAGE_KEYS = {
  topics: "kb_topics_v2",
  theme: "kb_theme_v2",
  fontSize: "kb_fontSize_v2",
};

const DEFAULT_TOPICS: Topic[] = [
  {
    id: "intro",
    title: "Welcome",
    icon: "book",
    completed: false,
    createdAt: Date.now(),
    children: [
      {
        id: "getting-started",
        title: "Getting Started",
        icon: "star",
        completed: false,
        createdAt: Date.now(),
        children: [],
        blocks: [
          {
            id: "b2",
            content:
              "## Getting Started\n\nThis is your personal knowledge base.\n\n- Tap any topic to **view** its content\n- Tap the pencil icon to **edit**\n- Use **Search** to find anything instantly\n- Tap + to **add** new topics\n- Swipe left on a topic to **delete** it\n- Long press to **toggle completion**",
          },
        ],
      },
      {
        id: "markdown-guide",
        title: "Markdown Guide",
        icon: "file-text",
        completed: false,
        createdAt: Date.now(),
        children: [],
        blocks: [
          {
            id: "b3",
            content:
              "## Markdown Guide\n\n# H1 Heading\n## H2 Heading\n### H3 Heading\n\n**Bold text** and *italic text*\n\n`inline code`\n\n```\ncode block\n```\n\n- List item one\n- List item two\n- List item three\n\n> This is a blockquote\n\nRegular paragraph text looks like this.",
          },
        ],
      },
    ],
    blocks: [
      {
        id: "b1",
        content:
          "# Welcome to Knowledge Base\n\nYour personal space for notes, ideas, and knowledge.\n\n**Tap a topic** in the list to start reading. Use the **edit** button to write your own content in Markdown.\n\nExplore the subtopics below to learn more.",
      },
    ],
  },
  {
    id: "ideas",
    title: "Ideas",
    icon: "zap",
    completed: false,
    createdAt: Date.now(),
    children: [],
    blocks: [
      {
        id: "b4",
        content:
          "# Ideas\n\nCapture your ideas here.\n\n- Idea one\n- Idea two\n- Idea three",
      },
    ],
  },
];

function findNode(nodes: Topic[], id: string): Topic | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findNode(node.children, id);
    if (found) return found;
  }
  return null;
}

function updateTree(
  nodes: Topic[],
  id: string,
  fn: (n: Topic) => Topic
): Topic[] {
  return nodes.map((n) => {
    if (n.id === id) return fn(n);
    return { ...n, children: updateTree(n.children, id, fn) };
  });
}

function deleteFromTree(nodes: Topic[], id: string): Topic[] {
  return nodes
    .filter((n) => n.id !== id)
    .map((n) => ({ ...n, children: deleteFromTree(n.children, id) }));
}

function flattenAll(nodes: Topic[]): Topic[] {
  let result: Topic[] = [];
  for (const n of nodes) {
    result.push(n);
    result = result.concat(flattenAll(n.children));
  }
  return result;
}

export function KnowledgeBaseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [topics, setTopics] = useState<Topic[]>(DEFAULT_TOPICS);
  const [themeKey, setThemeKeyState] = useState<ThemeKey>("paper");
  const [fontSize, setFontSizeState] = useState<
    "xs" | "sm" | "base" | "lg" | "xl"
  >("base");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [t, th, fs] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.topics),
          AsyncStorage.getItem(STORAGE_KEYS.theme),
          AsyncStorage.getItem(STORAGE_KEYS.fontSize),
        ]);
        if (t) setTopics(JSON.parse(t));
        if (th) setThemeKeyState(JSON.parse(th) as ThemeKey);
        if (fs) setFontSizeState(JSON.parse(fs));
      } catch {}
      setLoaded(true);
    };
    load();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.topics, JSON.stringify(topics)).catch(
      () => {}
    );
  }, [topics, loaded]);

  const setThemeKey = useCallback(async (key: ThemeKey) => {
    setThemeKeyState(key);
    await AsyncStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(key)).catch(
      () => {}
    );
  }, []);

  const setFontSize = useCallback(
    async (size: "xs" | "sm" | "base" | "lg" | "xl") => {
      setFontSizeState(size);
      await AsyncStorage.setItem(
        STORAGE_KEYS.fontSize,
        JSON.stringify(size)
      ).catch(() => {});
    },
    []
  );

  const addTopic = useCallback(
    (parentId?: string) => {
      const newId = generateId();
      const newTopic: Topic = {
        id: newId,
        title: "New Topic",
        icon: "file",
        completed: false,
        createdAt: Date.now(),
        children: [],
        blocks: [{ id: generateId(), content: "Start writing..." }],
      };
      if (!parentId) {
        setTopics((prev) => [...prev, newTopic]);
      } else {
        setTopics((prev) =>
          updateTree(prev, parentId, (n) => ({
            ...n,
            children: [...n.children, newTopic],
          }))
        );
      }
      return newId;
    },
    []
  );

  const deleteTopic = useCallback((id: string) => {
    setTopics((prev) => deleteFromTree(prev, id));
  }, []);

  const updateTopicTitle = useCallback((id: string, title: string) => {
    setTopics((prev) =>
      updateTree(prev, id, (n) => ({ ...n, title }))
    );
  }, []);

  const updateTopicIcon = useCallback((id: string, icon: string) => {
    setTopics((prev) =>
      updateTree(prev, id, (n) => ({ ...n, icon }))
    );
  }, []);

  const toggleTopicComplete = useCallback((id: string) => {
    setTopics((prev) =>
      updateTree(prev, id, (n) => ({ ...n, completed: !n.completed }))
    );
  }, []);

  const updateBlocks = useCallback((topicId: string, blocks: Block[]) => {
    setTopics((prev) =>
      updateTree(prev, topicId, (n) => ({ ...n, blocks }))
    );
  }, []);

  const findTopic = useCallback(
    (id: string) => findNode(topics, id),
    [topics]
  );

  const getAllTopicsFlat = useCallback(() => flattenAll(topics), [topics]);

  const importTopics = useCallback((data: Topic[]) => {
    setTopics(data);
  }, []);

  const exportTopics = useCallback(() => JSON.stringify(topics, null, 2), [topics]);

  const reorderTopics = useCallback(
    (items: Topic[], parentId?: string) => {
      if (!parentId) {
        setTopics(items);
      } else {
        setTopics((prev) =>
          updateTree(prev, parentId, (n) => ({ ...n, children: items }))
        );
      }
    },
    []
  );

  const moveTopic = useCallback((topicId: string, newParentId: string | null) => {
    setTopics((prev) => {
      const topic = findNode(prev, topicId);
      if (!topic) return prev;
      if (newParentId === topicId) return prev;
      // Remove from its current location
      const stripped = deleteFromTree(prev, topicId);
      // Insert at new location
      if (newParentId === null) {
        return [...stripped, topic];
      }
      return updateTree(stripped, newParentId, (n) => ({
        ...n,
        children: [...n.children, topic],
      }));
    });
  }, []);

  const getMoveDestinations = useCallback(
    (excludeId: string): Array<{ topic: Topic; depth: number; parentId: string | null }> => {
      // Collect all descendants of excludeId so we can skip them
      const excludedNode = findNode(topics, excludeId);
      const excludedIds = new Set<string>();
      if (excludedNode) {
        const collect = (n: Topic) => {
          excludedIds.add(n.id);
          n.children.forEach(collect);
        };
        collect(excludedNode);
      }

      const result: Array<{ topic: Topic; depth: number; parentId: string | null }> = [];
      const walk = (nodes: Topic[], depth: number, parentId: string | null) => {
        for (const n of nodes) {
          if (excludedIds.has(n.id)) continue;
          result.push({ topic: n, depth, parentId });
          walk(n.children, depth + 1, n.id);
        }
      };
      walk(topics, 0, null);
      return result;
    },
    [topics]
  );

  if (!loaded) return null;

  return (
    <KBContext.Provider
      value={{
        topics,
        themeKey,
        fontSize,
        setThemeKey,
        setFontSize,
        addTopic,
        deleteTopic,
        updateTopicTitle,
        updateTopicIcon,
        toggleTopicComplete,
        updateBlocks,
        findTopic,
        getAllTopicsFlat,
        importTopics,
        exportTopics,
        reorderTopics,
        moveTopic,
        getMoveDestinations,
      }}
    >
      {children}
    </KBContext.Provider>
  );
}

export function useKB() {
  const ctx = useContext(KBContext);
  if (!ctx) throw new Error("useKB must be used inside KnowledgeBaseProvider");
  return ctx;
}
