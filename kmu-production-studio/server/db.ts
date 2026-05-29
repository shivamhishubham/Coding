import fs from "fs";
import path from "path";
import { 
  ServerState, TopicCategory, CpmLevel, PriorityLevel, ScriptType, ProductionStage,
  User, Workspace, YoutubeChannel, NicheGuideline, TopicDatabase, VideoProject, 
  ProductionTool, GrowthMilestone, CompetitorIntel, FinancialMetric, VisualAsset, AiPromptLog
} from "../src/types";

const DB_PATH = path.join(process.cwd(), "db.json");

// Utility to generate UUIDv4
function uuid() {
  return "idx_" + Math.random().toString(36).substr(2, 9);
}

// Initial Mock Database State
const INITIAL_STATE: ServerState = {
  users: [
    {
      id: "u-shubham",
      name: "Shubham",
      email: "shivamhishubham@gmail.com",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  workspaces: [
    {
      id: "ws-kmu",
      name: "KMU Production Studio",
      userId: "u-shubham",
      createdAt: new Date().toISOString()
    }
  ],
  youtubeChannels: [
    {
      id: "ch-legends",
      workspaceId: "ws-kmu",
      youtubeChannelId: "UC_ancient_legends_real_api",
      title: "Ancient Legends",
      customUrl: "@AncientLegends",
      thumbnailUrl: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=120&q=80",
      description: "Delving into high-retention stories of Ancient Civilizations, lost machinery, and cosmic mysteries.",
      accessToken: "ya29.a0AfH6SM...",
      refreshToken: "1//04...",
      tokenExpiry: new Date(Date.now() + 3600 * 1000).toISOString(),
      scopes: ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly"],
      subscriberCount: 142050,
      viewCount: 27409200,
      videoCount: 42,
      lastSyncedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "ch-secrets",
      workspaceId: "ws-kmu",
      youtubeChannelId: "UC_government_covert_ops",
      title: "Chronicle Mysteries",
      customUrl: "@ChronicleMysteries",
      thumbnailUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=120&q=80",
      description: "Unraveling cold war conspiracies, strange disappearances, and underground strongholds.",
      accessToken: "ya29.a0AfH6TR...",
      refreshToken: "1//05...",
      tokenExpiry: new Date(Date.now() + 3600 * 1000).toISOString(),
      scopes: ["https://www.googleapis.com/auth/youtube.readonly"],
      subscriberCount: 25400,
      viewCount: 4120800,
      videoCount: 18,
      lastSyncedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  nicheGuidelines: [
    {
      id: "g-curiosity",
      workspaceId: "ws-kmu",
      topicTitle: "Curiosity Loop Science",
      markdownBody: `# KMU Strategic Curiosity Loops
High-retention faceless videos thrive of structural mystery. Here are the 3-step laws:
1. **The Gap Opening**: Open the intro (first 10 seconds) with an incomplete truth. Never reveal the main climax.
2. **The Tension Rollercoaster**: Every 45 seconds, insert a 'but then...' beat.
3. **Morbid Satisfaction**: Deliver the resolution only in the final 30 seconds of the video, leading immediately into the next hook.`,
      updatedAt: new Date().toISOString()
    },
    {
      id: "g-thumbnail",
      workspaceId: "ws-kmu",
      topicTitle: "Thumbnail Psychology Rules",
      markdownBody: `# Click-Through-Rate (CTR) Guidelines
To bypass saturated feeds, avoid multi-text confusion:
- **Rule 1**: Maximum 3 visual focal points. (e.g., An artifact, an red circle arrow, expression of wonder).
- **Rule 2**: Dark backgrounds with high high-frequency contrast.
- **Rule 3**: Forbidden text (maximum 2 words, e.g. "THEY LIED" or "FOUND INSIDE").`,
      updatedAt: new Date().toISOString()
    }
  ],
  topics: [
    {
      id: "topic-1",
      workspaceId: "ws-kmu",
      category: TopicCategory.ANCIENT_CIVILIZATIONS,
      title: "The 10,000 Year Old Battery Found in Baghdad",
      viralityScore: 94,
      cpmLevel: CpmLevel.HIGH,
      priorityRating: PriorityLevel.CRITICAL,
      emotionType: "Awe / Morbid Curiosity",
      isConverted: true
    },
    {
      id: "topic-2",
      workspaceId: "ws-kmu",
      category: TopicCategory.LOST_TECHNOLOGIES,
      title: "How the Egyptians Melted Quartz with Solar Dishes",
      viralityScore: 89,
      cpmLevel: CpmLevel.ULTRA,
      priorityRating: PriorityLevel.HIGH,
      emotionType: "Wonder",
      isConverted: true
    },
    {
      id: "topic-3",
      workspaceId: "ws-kmu",
      category: TopicCategory.GOVERNMENT_SECRETS,
      title: "The Banned Map in the Vatican Archives That Shows Coastlines Under the Ice",
      viralityScore: 97,
      cpmLevel: CpmLevel.HIGH,
      priorityRating: PriorityLevel.CRITICAL,
      emotionType: "Fear of Conspiracy",
      isConverted: true
    },
    {
      id: "topic-4",
      workspaceId: "ws-kmu",
      category: TopicCategory.HIDDEN_UNDERGROUND_PLACES,
      title: "The Subterranean City Discovered Beneath Ankara With Room for 20,000 People",
      viralityScore: 82,
      cpmLevel: CpmLevel.MEDIUM,
      priorityRating: PriorityLevel.MEDIUM,
      emotionType: "Claustrophobia / Awe",
      isConverted: false
    },
    {
      id: "topic-5",
      workspaceId: "ws-kmu",
      category: TopicCategory.SECRET_SOCIETIES,
      title: "The Society of Nine Unknown Men Who Guard Ancient Indian Technologies",
      viralityScore: 91,
      cpmLevel: CpmLevel.ULTRA,
      priorityRating: PriorityLevel.HIGH,
      emotionType: "Esoteric Mystery",
      isConverted: false
    }
  ],
  videos: [
    {
      id: "vid-1",
      workspaceId: "ws-kmu",
      topicId: "topic-1",
      title: "The Forbidden Baghdad Batteries: 10k Years Old?",
      uploadOrder: 1,
      stage: ProductionStage.PUBLISHED,
      hookText: "In 1936, workers near Baghdad unearthed a clay jar holding a copper cylinder and an iron rod. It generated over 1 volt of electricity... 2000 years before Alessandro Volta was born.",
      midVideoHook: "But here is the detail history books refuse to publish: what were they powering? Electroplating gold, or something far more ancient?",
      endingNarration: "Whether it was an ancient therapeutic shock therapy, a secret golden guild trademark, or a leftover energy capsule, the Baghdad Battery remains a silent defiance of linear history.",
      finalLine: "And maybe, just maybe, our current electric age isn't the first, but merely the next.",
      scriptContent: `[INTRO CLIPS: Spark generators, ancient desert ruins]
Narrator: "In 1936, workers near Baghdad unearthed a simple clay jar. But inside rested an impossible device: a copper cylinder, an asphalt plug, and a rusted iron rod. When modern electrochemists added vinegar, it generated over 1 volt of pure electricity. 

This was the Baghdad Battery. Built 2000 years before modern science claimed Volta invented primary cells.

[B-ROLL: Zooming into yellowed blueprints]
Why would an ancient Parthian community need electricity? Historians claim it was for gold electroplating. 

[SOUND EFFECT: Suspenseful synth hit]
But here is the detail they refuse to publish: the sheer volume of jars discovered hints at an interconnected grid. Were they powering lighting inside pitch-black tombs? Or was it something far more ancient, lost in the sands of time?

[OUTRO: Desert wind soundscape]
Whether it was an ancient medicinal shock therapy, a secret guild trademark, or a leftover energetic capsule, the Baghdad Battery remains a silent defiance of linear history.

And maybe, just maybe, our current electric age isn't the first... but merely the next."`,
      scriptStructure: ScriptType.NETFLIX_4_BEAT,
      tensionPoints: [90, 85, 75, 95, 82, 88, 92, 98],
      audioTrackUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      metaTitle: "An Ancient Device Volta Didn't Want You to Know About",
      metaDescription: "The true story of the Baghdad Battery, an archaeological mystery that proves ancient communities mastered electrochemical voltage.",
      tagGroups: ["baghdad battery", "ancient electricity", "forbidden archaeology", "kmu history"],
      thumbnailUrl: "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=500&q=80",
      youtubeChannelId: "ch-legends",
      youtubeVideoId: "dQw4w9WgXcQ",
      uploadStatus: "COMPLETED",
      privacyStatus: "PUBLIC",
      apiLikes: 14050,
      apiComments: 1204,
      apiViews: 240950,
      publishedAt: "2026-05-15T12:00:00Z",
      views: 240950,
      ctr: 11.2,
      retentionRate: 64.5,
      rpm: 8.5,
      earnings: 2048.07
    },
    {
      id: "vid-2",
      workspaceId: "ws-kmu",
      topicId: "topic-2",
      title: "How Ancient Solar Reflectors Melted Granite Crystals",
      uploadOrder: 2,
      stage: ProductionStage.EDITING,
      hookText: "Granite requires 1200 degrees Celsius to melt. Yet, ancient obelisks display perfectly vitrified crystal channels. How could solar power be the answer?",
      midVideoHook: "While archaeologists argue copper chisels were sufficient, solar mirrors prove a different paradigm.",
      endingNarration: "Harnessing the immense focal radiance of the sun, our ancestors didn't chisel mountains—they liquified them.",
      finalLine: "We look back on stone builders as primitive, but they were solar chemists.",
      scriptContent: `Narrator: "Granite requires an immense 1,200 degrees Celsius to melt. Yet, ancient obelisks in Aswan display perfectly vitrified, glass-slick crystal channels. Historical tools suggest copper chisels. But the math doesn't check out. How?"`,
      scriptStructure: ScriptType.MR_BALLEN_METHOD,
      tensionPoints: [85, 80, 88, 70],
      audioTrackUrl: null,
      metaTitle: "Liquid Stone: The Egyptian Solar Secret",
      metaDescription: "How ancient Egyptian stonemasons may have used high-heat focal mirrors to cut granite.",
      tagGroups: ["ancient egypt", "solar melting", "aswan quarries", "kmu science"],
      thumbnailUrl: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?w=500&q=80",
      youtubeChannelId: "ch-legends",
      youtubeVideoId: null,
      uploadStatus: "NOT_UPLOADED",
      privacyStatus: "UNLISTED",
      apiLikes: 0,
      apiComments: 0,
      apiViews: 0,
      publishedAt: null,
      views: 0,
      ctr: 0,
      retentionRate: 0,
      rpm: 0,
      earnings: 0
    },
    {
      id: "vid-3",
      workspaceId: "ws-kmu",
      topicId: "topic-3",
      title: "The Secret Map of Antarctica Sealed under the Vatican Vatican",
      uploadOrder: 3,
      stage: ProductionStage.RESEARCH,
      hookText: "A secret map drawn in the Middle Ages shows Antarctica free of ice, with flowing rivers. It matches exact modern satellite radar scans of the bedrock.",
      midVideoHook: "But Antarctica has been covered in ice for 15 million years. Who sailed it to draw rivers?",
      endingNarration: "A mystery pointing to global pre-ice age maritime explorers that history has long swept under the rug.",
      finalLine: "The ice is melting, and with it, the truth is rising.",
      scriptContent: `Narrator: "A map sealed in the deepest chambers of the Vatican Archives contains a terrifying detail: Antarctica, completely free of ice. With rolling valleys and flowing rivers."`,
      scriptStructure: ScriptType.HITCHCOCK_SUSPENSE,
      tensionPoints: [95, 90, 85, 98],
      audioTrackUrl: null,
      metaTitle: "The Bedrock Secret of Antarctica Vatican Map",
      metaDescription: "Decoding the Piri Reis and Vatican blueprints representing Antarctica bedrock details.",
      tagGroups: ["vatican maps", "antarctica history", "ancient maps"],
      thumbnailUrl: "https://images.unsplash.com/photo-1548345680-f5475ea5df84?w=500&q=80",
      youtubeChannelId: "ch-secrets",
      youtubeVideoId: null,
      uploadStatus: "NOT_UPLOADED",
      privacyStatus: "UNLISTED",
      apiLikes: 0,
      apiComments: 0,
      apiViews: 0,
      publishedAt: null,
      views: 0,
      ctr: 0,
      retentionRate: 0,
      rpm: 0,
      earnings: 0
    }
  ],
  visualAssets: [
    {
      id: "v-1",
      videoProjectId: "vid-1",
      sourcePlatform: "Canva Pro Thumbnail Template",
      fileUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&q=80"
    }
  ],
  aiPrompts: [
    {
      id: "p-1",
      videoProjectId: "vid-1",
      targetEngine: "Gemini 3.5 Flash",
      promptText: "Write a high emotion 4-beat structure hook about Baghdad Battery discovered in Parthia.",
      outputSummary: "Successfully output: 'In 1936, clay jars...' matching high curiosity looping parameters."
    }
  ],
  productionTools: [
    {
      id: "tool-1",
      workspaceId: "ws-kmu",
      name: "ElevenLabs Creator Suite",
      purpose: "Ultra-realistic AI voice cloning for voiceovers",
      monthlyCost: 22.0,
      billingDate: "2026-06-15T00:00:00Z"
    },
    {
      id: "tool-2",
      workspaceId: "ws-kmu",
      name: "Claude 3.5 Pro",
      purpose: "Advanced script structural editing and content loops",
      monthlyCost: 20.0,
      billingDate: "2026-06-20T00:00:00Z"
    },
    {
      id: "tool-3",
      workspaceId: "ws-kmu",
      name: "Midjourney Studio Tier",
      purpose: "B-roll image asset generation for high-relevance editing",
      monthlyCost: 30.0,
      billingDate: "2026-06-10T00:00:00Z"
    }
  ],
  growthMilestones: [
    {
      id: "milestone-1",
      workspaceId: "ws-kmu",
      title: "Cross 100k channel subscribers combined",
      achievedAt: "2026-04-12T15:30:00Z"
    },
    {
      id: "milestone-2",
      workspaceId: "ws-kmu",
      title: "Verify Google AdSense PIN Delivery",
      achievedAt: "2026-05-01T08:00:00Z"
    },
    {
      id: "milestone-3",
      workspaceId: "ws-kmu",
      title: "Achieve $5,000 combined monthly ad revenue payout",
      achievedAt: null
    }
  ],
  competitors: [
    {
      id: "comp-1",
      workspaceId: "ws-kmu",
      channelName: "MrBallen",
      strengths: ["Suspense build-up", "Excellent human storytelling voice", "High-frequency uploads"],
      weaknesses: ["Poor stock visual quality", "Lacks detailed geographical mapping overlays"],
      kmuAdvantage: "Utilize beautiful cartography graphics and precise 3D terrain overlays to hold the audience's visual attention longer."
    },
    {
      id: "comp-2",
      workspaceId: "ws-kmu",
      channelName: "Bright Side",
      strengths: ["Massive team size", "Excellent bright colors", "Familiar branding"],
      weaknesses: ["Repetitive content voids of mystery", "Generic voiceovers that disengage sophisticated listeners"],
      kmuAdvantage: "Target highly specialized sub-niches like Vatican Archives and ancient Indian technologies that arouse deep curiosity loops."
    }
  ],
  financials: [
    {
      id: "fin-1",
      workspaceId: "ws-kmu",
      month: "March 2026",
      revenue: 1250.0,
      expenses: 150.0
    },
    {
      id: "fin-2",
      workspaceId: "ws-kmu",
      month: "April 2026",
      revenue: 3400.0,
      expenses: 120.0
    },
    {
      id: "fin-3",
      workspaceId: "ws-kmu",
      month: "May 2026",
      revenue: 5690.45,
      expenses: 72.0
    }
  ],
  sqlLogs: [
    `-- Initialize Prisma Client on datasource db (postgresql:3000)
Initializing database connections...`,
    `Database synced successfully with Prisma Client! 
Query: SELECT * FROM "User" WHERE "email" = 'shivamhishubham@gmail.com' LIMIT 1;
Returned 1 row.`
  ]
};

// Ensure JSON file exists and load it
export function getDb(): ServerState {
  if (!fs.existsSync(DB_PATH)) {
    saveDb(INITIAL_STATE);
    return INITIAL_STATE;
  }
  try {
    const rawData = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(rawData);
  } catch (err) {
    console.error("Failed to read database, resetting to initial state", err);
    saveDb(INITIAL_STATE);
    return INITIAL_STATE;
  }
}

export function saveDb(state: ServerState) {
  fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), "utf-8");
}

// Log pseudo Prisma Client / raw PostgreSQL operations to our log buffer
export function logSQL(query: string) {
  const db = getDb();
  const timestamp = new Date().toISOString().replace('T', ' ').substr(0, 19);
  db.sqlLogs.push(`[${timestamp}] [PRISMA-CLIENT-ENGINE] Query: ${query}`);
  if (db.sqlLogs.length > 80) {
    db.sqlLogs.shift();
  }
  saveDb(db);
}

// Add User helper
export function createUser(name: string, email: string, password?: string): User {
  const db = getDb();
  const newUser: User = {
    id: uuid(),
    name,
    email,
    password: password || "hashed_password_val",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.users.push(newUser);
  logSQL(`INSERT INTO "User" ("id", "name", "email", "password", "createdAt", "updatedAt") VALUES ('${newUser.id}', '${name}', '${email}', '${newUser.password}', NOW(), NOW());`);
  saveDb(db);
  return newUser;
}

// Ingest automated Topic helper
export function addTopic(workspaceId: string, category: TopicCategory, title: string, viralityScore: number, cpmLevel: CpmLevel, priorityRating: PriorityLevel, emotionType: string): TopicDatabase {
  const db = getDb();
  const newTopic: TopicDatabase = {
    id: uuid(),
    workspaceId,
    category,
    title,
    viralityScore,
    cpmLevel,
    priorityRating,
    emotionType,
    isConverted: false
  };
  db.topics.push(newTopic);
  logSQL(`INSERT INTO "TopicDatabase" ("id", "workspaceId", "category", "title", "viralityScore", "cpmLevel", "priorityRating", "emotionType", "isConverted") VALUES ('${newTopic.id}', '${workspaceId}', '${category}', '${title.replace(/'/g, "''")}', ${viralityScore}, '${cpmLevel}', '${priorityRating}', '${emotionType}', FALSE);`);
  saveDb(db);
  return newTopic;
}

// Add Video Project helper
export function convertTopicToProject(topicId: string, customTitle?: string): VideoProject {
  const db = getDb();
  const topic = db.topics.find(t => t.id === topicId);
  if (!topic) throw new Error("Topic not found");
  
  topic.isConverted = true;
  
  const uploadOrder = db.videos.length + 1;
  const newProject: VideoProject = {
    id: uuid(),
    workspaceId: topic.workspaceId,
    topicId: topic.id,
    title: customTitle || topic.title + " (Production Draft)",
    uploadOrder,
    stage: ProductionStage.IDEATION,
    hookText: "",
    midVideoHook: "",
    endingNarration: "",
    finalLine: "",
    scriptContent: "",
    scriptStructure: ScriptType.NETFLIX_4_BEAT,
    tensionPoints: [70, 75, 80, 85],
    audioTrackUrl: null,
    metaTitle: topic.title,
    metaDescription: `Discover the deepest mysteries regarding ${topic.title}. Powered by high CPM KMU metrics.`,
    tagGroups: [topic.category.toLowerCase().replace(/_/g, ' '), "mystery", "history", "kmu"],
    thumbnailUrl: null,
    youtubeChannelId: db.youtubeChannels[0]?.id || null,
    youtubeVideoId: null,
    uploadStatus: "NOT_UPLOADED",
    privacyStatus: "UNLISTED",
    apiLikes: 0,
    apiComments: 0,
    apiViews: 0,
    publishedAt: null,
    views: 0,
    ctr: 0.0,
    retentionRate: 0.0,
    rpm: topic.cpmLevel === CpmLevel.ULTRA ? 12.5 : topic.cpmLevel === CpmLevel.HIGH ? 8.5 : topic.cpmLevel === CpmLevel.MEDIUM ? 4.5 : 2.0,
    earnings: 0.0
  };
  
  db.videos.push(newProject);
  logSQL(`UPDATE "TopicDatabase" SET "isConverted" = TRUE WHERE "id" = '${topicId}';`);
  logSQL(`INSERT INTO "VideoProject" ("id", "workspaceId", "topicId", "title", "uploadOrder", "stage", "metaTitle", "metaDescription", "youtubeChannelId", "uploadStatus") VALUES ('${newProject.id}', '${newProject.workspaceId}', '${topicId}', '${newProject.title.replace(/'/g, "''")}', ${uploadOrder}, 'IDEATION', '${newProject.metaTitle.replace(/'/g, "''")}', '${newProject.metaDescription.replace(/'/g, "''")}', ${newProject.youtubeChannelId ? `'${newProject.youtubeChannelId}'` : 'NULL'}, 'NOT_UPLOADED');`);
  saveDb(db);
  return newProject;
}
