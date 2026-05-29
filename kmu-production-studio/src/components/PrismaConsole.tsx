/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useStudioStore } from "../store";
import { Terminal, Database, Code, RefreshCw, Layers } from "lucide-react";

export function PrismaConsole() {
  const store = useStudioStore();
  const [selectedTable, setSelectedTable] = useState<string>("topics");
  const [activeSubTab, setActiveSubTab] = useState<string>("sql-logs");

  const SCHEMA_CODE = `datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-engine"
}

// ==========================================
// USER MODEL (Completely clean, no roles)
// ==========================================
model User {
  id        String      @id @default(uuid())
  name      String?
  email     String      @unique
  password  String      // Hashed password string
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt
  workspaces Workspace[] // One-to-many relationship with Workspaces
}

// Global Workspace containing the KMU Niche Blueprint rules
model Workspace {
  id               String            @id @default(uuid())
  name             String            @default("KMU Production Studio")
  createdAt        DateTime          @default(now())
  
  // Link to Owner User
  userId           String
  user             User              @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  // YouTube Integration
  youtubeChannels  YoutubeChannel[]  // One workspace can connect/manage multiple YouTube channels
  nicheGuidelines  NicheGuideline[]  // PART 01
  topics           TopicDatabase[]   // PART 02
  videos           VideoProject[]    // PART 03 & 04
  productionTools  ProductionTool[]  // PART 05
  growthMilestones GrowthMilestone[] // PART 06
  competitors      CompetitorIntel[] // PART 07
  financials       FinancialMetric[] // PART 08

  @@index([userId])
}

// ==========================================
// NEW: YOUTUBE DATA API CHANNEL INTEGRATION
// ==========================================
model YoutubeChannel {
  id               String         @id @default(uuid())
  workspaceId      String
  workspace        Workspace      @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  
  // YouTube Data API Meta
  youtubeChannelId String         @unique // The permanent Google Channel ID (starts with UC...)
  title            String         // Channel name pulled from YouTube API
  customUrl        String?        // Handle (e.g., @MyProductionStudio)
  thumbnailUrl     String?        // Channel profile avatar string
  description      String?        @db.Text
  
  // Google OAuth credentials for background cron jobs & API requests
  accessToken      String?        @db.Text
  refreshToken     String?        @db.Text
  tokenExpiry      DateTime?
  scopes           String[]       // Scopes requested (e.g., ["youtube.upload", "youtube.readonly"])
  
  // Live Channel Metrics synced directly from the API
  subscriberCount  Int            @default(0)
  viewCount        Int            @default(0) // Cumulative channel views
  videoCount       Int            @default(0) // Total public uploads
  lastSyncedAt     DateTime?
  
  videos           VideoProject[] // Tracks which videos are assigned/uploaded here
  createdAt        DateTime       @default(now())
  updatedAt        DateTime       @updatedAt

  @@index([workspaceId])
}

// PART 01: Strategy & Psychology Pinned Reference Docs
model NicheGuideline {
  id           String    @id @default(uuid())
  workspaceId  String
  workspace    Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  topicTitle   String    // e.g., "Curiosity Loop Science", "Thumbnail Psychology"
  markdownBody String    @db.Text
  updatedAt    DateTime  @updatedAt

  @@index([workspaceId])
}

// PART 02: The 800+ Viral Topic Repository
model TopicDatabase {
  id             String        @id @default(uuid())
  workspaceId    String
  workspace      Workspace     @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  category       TopicCategory
  title          String
  viralityScore  Int           // 1 to 100 scale
  cpmLevel       CpmLevel      @default(MEDIUM)
  priorityRating PriorityLevel @default(MEDIUM)
  emotionType    String        // e.g., "Fear", "Awe", "Morbid Curiosity"
  isConverted    Boolean       @default(false)
  videoProject   VideoProject? // Connects cleanly once an idea is chosen for production

  @@index([workspaceId])
}

// PART 03 & 04: The Video Project Core Node
model VideoProject {
  id               String          @id @default(uuid())
  workspaceId      String
  workspace        Workspace       @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  topicId          String?         @unique
  topic            TopicDatabase?  @relation(fields: [topicId], references: [id], onDelete: SetNull)
  title            String
  uploadOrder      Int             // Track sequence (1 to 30+)
  stage            ProductionStage @default(IDEATION)
  
  // Script & Framework Layouts (PART 03 & PART 04)
  hookText         String?         @db.Text
  midVideoHook     String?         @db.Text
  endingNarration  String?         @db.Text
  finalLine        String?         @db.Text
  scriptContent    String?         @db.Text        // Full narration script file text
  scriptStructure  ScriptType      @default(NETFLIX_4_BEAT)
  tensionPoints    Json?           // Array string timestamps of drop-offs
  
  // Production Assets (PART 05)
  audioTrackUrl    String?         // Path to your recorded voiceover file
  visualAssets     VisualAsset[]
  aiPrompts        AiPromptLog[]
  
  // SEO & Optimization
  metaTitle        String?
  metaDescription  String?         @db.Text
  tagGroups        String[]
  thumbnailUrl     String?
  
  // ==========================================
  // NEW: YOUTUBE DATA API VIDEO SPECIFIC SYNC
  // ==========================================
  youtubeChannelId String?
  youtubeChannel   YoutubeChannel? @relation(fields: [youtubeChannelId], references: [id], onDelete: SetNull)
  youtubeVideoId   String?         @unique         // The unique 11-character video string from YouTube URL
  uploadStatus     String?         @default("NOT_UPLOADED") // NOT_UPLOADED, PROCESSING, COMPLETED, FAILED
  privacyStatus    String?         @default("UNLISTED")    // PUBLIC, PRIVATE, UNLISTED
  
  // Live Engagement metrics verified directly from YouTube Data API response
  apiLikes         Int             @default(0)
  apiComments      Int             @default(0)
  apiViews         Int             @default(0)
  
  // Analytics & Post-Publish tracking (PART 06 & PART 08 Studio Dashboard Overrides)
  publishedAt      DateTime?
  views            Int             @default(0)
  ctr              Float           @default(0.0)
  retentionRate    Float           @default(0.0)
  rpm              Float           @default(0.0)
  earnings         Float           @default(0.0)

  @@index([workspaceId])
  @@index([youtubeChannelId])
}

model VisualAsset {
  id             String       @id @default(uuid())
  videoProjectId String
  videoProject   VideoProject @relation(fields: [videoProjectId], references: [id], onDelete: Cascade)
  sourcePlatform String       // Canva, Premiere Asset, After Effects Link, Web
  fileUrl        String

  @@index([videoProjectId])
}

model AiPromptLog {
  id             String       @id @default(uuid())
  videoProjectId String
  videoProject   VideoProject @relation(fields: [videoProjectId], references: [id], onDelete: Cascade)
  targetEngine   String       // Claude, Gemini, GPT, Bing
  promptText     String       @db.Text
  outputSummary  String?      @db.Text

  @@index([videoProjectId])
}

// PART 05: Platform Infrastructure Tools & Subscriptions Costs
model ProductionTool {
  id          String    @id @default(uuid())
  workspaceId String
  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  name        String    // e.g., "Claude Pro", "Midjourney"
  purpose     String
  monthlyCost Float
  billingDate DateTime?

  @@index([workspaceId])
}

// PART 06: Growth Milestones Placeholder
model GrowthMilestone {
  id          String    @id @default(uuid())
  workspaceId String
  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  title       String
  achievedAt  DateTime?

  @@index([workspaceId])
}

// PART 07: Competitor Strategy Board
model CompetitorIntel {
  id           String    @id @default(uuid())
  workspaceId  String
  workspace    Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  channelName  String    // MrBallen, Bright Side, etc.
  strengths    String[]
  weaknesses   String[]
  kmuAdvantage String    @db.Text

  @@index([workspaceId])
}

// PART 08: Financial Metrics Placeholder
model FinancialMetric {
  id          String    @id @default(uuid())
  workspaceId String
  workspace   Workspace @relation(fields: [workspaceId], references: [id], onDelete: Cascade)
  month       String
  revenue     Float     @default(0.0)
  expenses    Float     @default(0.0)

  @@index([workspaceId])
}

// System Enums
enum TopicCategory {
  ANCIENT_CIVILIZATIONS
  ANCIENT_INDIA
  DARK_HISTORY
  GOVERNMENT_SECRETS
  STRANGE_DISAPPEARANCES
  SECRET_SOCIETIES
  LOST_TECHNOLOGIES
  HIDDEN_UNDERGROUND_PLACES
  COLD_WAR_MYSTERIES
  MYSTERIOUS_MAPS
}
`;

  const sqlLogsRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (sqlLogsRef.current) {
      sqlLogsRef.current.scrollTop = sqlLogsRef.current.scrollHeight;
    }
  }, [store.sqlLogs]);

  // Fetch the active rows based on table select
  const getTableRows = () => {
    switch (selectedTable) {
      case "users": return store.users;
      case "workspaces": return store.workspaces;
      case "youtubeChannels": return store.youtubeChannels;
      case "nicheGuidelines": return store.nicheGuidelines;
      case "topics": return store.topics;
      case "videos": return store.videos;
      case "productionTools": return store.productionTools;
      case "growthMilestones": return store.growthMilestones;
      case "competitors": return store.competitors;
      case "financials": return store.financials;
      default: return [];
    }
  };

  const rows = getTableRows();

  return (
    <div className="space-y-6">
      {/* Upper Grid: Schema Definition and Interactive DB Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="prisma-structural-nodes">
        
        {/* PostgreSQL / Prisma Schema Viewer */}
        <div className="bg-slate-900 border border-slate-850 rounded-xl overflow-hidden shadow-sm flex flex-col h-[480px]">
          <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Code className="w-4 h-4 text-emerald-400" />
              <span className="font-display font-medium text-xs text-slate-200 tracking-wide uppercase">schema.prisma (Active Rules)</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] text-slate-400 font-mono">Postgres Connection Active</span>
            </div>
          </div>
          <div className="p-4 flex-1 overflow-y-auto font-mono text-xs text-slate-400 leading-snug">
            <pre className="whitespace-pre-wrap">{SCHEMA_CODE}</pre>
            <div className="mt-4 pt-4 border-t border-slate-800 text-[11px] text-slate-500">
              <p>Model definitions successfully synced to Prisma Schema generator client engine.</p>
            </div>
          </div>
        </div>

        {/* Live database browser mapping local db.json */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs flex flex-col h-[480px]">
          <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Database className="w-4 h-4 text-blue-500" />
              <span className="font-display font-medium text-xs text-slate-700 tracking-wide uppercase">Interactive PostgreSQL Records</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={store.fetchState}
                className="text-slate-500 hover:text-slate-800 p-1 rounded-md transition-colors"
                title="Refresh Table View"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap gap-1.5">
            {["users", "workspaces", "youtubeChannels", "nicheGuidelines", "topics", "videos", "productionTools", "growthMilestones", "competitors", "financials"].map(tbl => (
              <button
                key={tbl}
                onClick={() => setSelectedTable(tbl)}
                className={`px-2.5 py-1 text-[11px] font-mono rounded-md border transition-all ${
                  selectedTable === tbl 
                    ? "bg-slate-900 border-slate-900 text-white font-semibold"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {tbl}
              </button>
            ))}
          </div>

          {/* Records Table View */}
          <div className="flex-1 overflow-auto p-4">
            {rows.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                <Layers className="w-8 h-8 text-slate-400 mb-2" />
                <h4 className="text-xs font-semibold text-slate-700">Empty PostgreSQL Table</h4>
                <p className="text-[11px] text-slate-500 max-w-xs mt-1">
                  Table <code className="bg-slate-200 px-1 py-0.5 rounded text-rose-600">{selectedTable}</code> contains zero entries. Trigger actions or syncs to seed records!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-100/70 p-2 rounded border border-slate-200">
                  <span className="text-[11px] font-mono text-slate-500 uppercase">
                    Relation schema: {selectedTable}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    Total: {rows.length} rows
                  </span>
                </div>
                
                <div className="space-y-3 font-mono text-[11px]">
                  {rows.map((row: any, i) => (
                    <div key={row.id || i} className="bg-slate-50 border border-slate-200 rounded-lg p-3 relative overflow-hidden">
                      <div className="absolute right-2 top-2 bg-slate-200/60 px-1.5 py-0.5 rounded text-[10px] text-slate-600 font-bold">
                        #{i + 1}
                      </div>
                      <div className="font-semibold text-blue-600 mb-2 pr-12 truncate break-all">
                        ID: {row.id}
                      </div>
                      <div className="text-slate-700 space-y-1 overflow-x-auto max-w-full whitespace-pre-wrap leading-relaxed">
                        {Object.entries(row)
                          .filter(([key]) => key !== "id")
                          .map(([key, val]) => (
                            <div key={key} className="grid grid-cols-3 gap-2 py-0.5 border-b border-slate-100 last:border-0 hover:bg-slate-100/50">
                              <span className="text-slate-500 truncate font-semibold">{key}:</span>
                              <span className="text-slate-800 col-span-2 truncate break-words">
                                {typeof val === "object" ? JSON.stringify(val) : String(val)}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Lower Terminal Panel holding SQL Logs */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-blue-400" />
            <span className="font-display font-medium text-xs text-slate-200 tracking-wide uppercase">Prisma Client Query & SQL Log Pipeline</span>
          </div>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setActiveSubTab("sql-logs")}
              className={`px-3 py-1 text-[10px] uppercase tracking-wider font-mono rounded ${
                activeSubTab === "sql-logs" ? "bg-blue-600 text-white font-semibold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Live SQL Streams
            </button>
            <button
              onClick={() => setActiveSubTab("prisma-doc")}
              className={`px-3 py-1 text-[10px] uppercase tracking-wider font-mono rounded ${
                activeSubTab === "prisma-doc" ? "bg-blue-600 text-white font-semibold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              PRISMA API HELP
            </button>
          </div>
        </div>

        {activeSubTab === "sql-logs" ? (
          <div className="p-4 bg-slate-950 font-mono text-[11px] text-slate-300 h-60 overflow-y-auto flex flex-col space-y-1.5" ref={sqlLogsRef}>
            {store.sqlLogs.length === 0 ? (
              <p className="text-slate-500 italic">Listening for database transactions...</p>
            ) : (
              store.sqlLogs.map((log, i) => {
                let colorClass = "text-slate-450";
                if (log.includes("INSERT")) colorClass = "text-emerald-400";
                else if (log.includes("UPDATE")) colorClass = "text-amber-400";
                else if (log.includes("DELETE")) colorClass = "text-rose-400";
                else if (log.includes("Query:")) colorClass = "text-blue-300";
                
                return (
                  <p key={i} className={`whitespace-pre-wrap leading-relaxed ${colorClass}`}>
                    {log}
                  </p>
                );
              })
            )}
          </div>
        ) : (
          <div className="p-5 bg-slate-950 font-mono text-xs text-slate-400 h-60 overflow-y-auto space-y-3">
            <h4 className="text-slate-200 font-semibold border-b border-slate-800 pb-1">How you would invoke this model inside a true NextJS API endpoint:</h4>
            
            <div className="space-y-4">
              <div>
                <p className="text-slate-350">// 1. Ingesting Gemini generated topics directly into PostgreSQL:</p>
                <pre className="bg-slate-900 p-2.5 rounded text-[11px] text-emerald-400 overflow-x-auto mt-1">
{`const topics = await prisma.topicDatabase.createMany({
  data: [
    { title: "baghdad battery", category: "LOST_TECHNOLOGIES", viralityScore: 94 },
    { title: "antarctic cave map", category: "MYSTERIOUS_MAPS", viralityScore: 92 }
  ]
})`}
                </pre>
              </div>

              <div>
                <p className="text-slate-350">// 2. Querying Video Projects along with connected Channels:</p>
                <pre className="bg-slate-900 p-2.5 rounded text-[11px] text-emerald-400 overflow-x-auto mt-1">
{`const activeWorkspaces = await prisma.workspace.findMany({
  where: { userId: "shubham_id" },
  include: {
    youtubeChannels: true,
    videos: {
      orderBy: { uploadOrder: "asc" }
    }
  }
})`}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
