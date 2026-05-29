import React, { useState } from "react";
import { useStudioStore } from "../store";
import { TopicCategory, TopicDatabase, CpmLevel, PriorityLevel, ProductionStage } from "../types";
import { 
  Sparkles, Plus, RefreshCw, Layers, ArrowRight, CheckCircle, 
  Search, ListChecks, Upload, Database, CheckSquare, Clock, 
  Play, Video, AlignJustify, ExternalLink, HelpCircle
} from "lucide-react";

interface TopicIngestProps {
  onOpenManualTopicDialog: () => void;
}

export function TopicIngest({ onOpenManualTopicDialog }: TopicIngestProps) {
  const store = useStudioStore();
  const [activeCategory, setActiveCategory] = useState<TopicCategory | "ALL">("ALL");
  const [activeFilterStatus, setActiveFilterStatus] = useState<"ALL" | "PENDING" | "PRODUCTION" | "DONE">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [bulkInput, setBulkInput] = useState("");
  const [bulkCategory, setBulkCategory] = useState<TopicCategory>(TopicCategory.ANCIENT_CIVILIZATIONS);
  const [bulkCpm, setBulkCpm] = useState<CpmLevel>(CpmLevel.HIGH);
  const [bulkPriority, setBulkPriority] = useState<PriorityLevel>(PriorityLevel.MEDIUM);
  const [ingestStatus, setIngestStatus] = useState<string | null>(null);
  const [showBulkCard, setShowBulkCard] = useState(false);

  // Gemini AI single category ingest
  const handleAiIngest = async () => {
    const catToIngest = activeCategory === "ALL" ? TopicCategory.ANCIENT_CIVILIZATIONS : activeCategory;
    setIngestStatus(`Querying Gemini 3.5 Flash Model Workspace... Scraping high-CPM concepts for ${catToIngest.replace(/_/g, ' ')}...`);
    try {
      const result = await store.ingestTopics(catToIngest);
      if (result.success) {
        setIngestStatus(`Success! Ingested ${result.topicsCount} specialized cinematic concepts into the database.`);
      } else {
        setIngestStatus(`Ingestion failed: ${result.message}`);
      }
    } catch (err: any) {
      setIngestStatus(`Request error: ${err.message}`);
    }
  };

  // Bulk manual paste upload (Supports pasting up to 100 lines/topics)
  const handleBulkUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkInput.trim()) return;

    const titles = bulkInput
      .split("\n")
      .map(line => line.trim())
      .filter(line => line.length > 3);

    if (titles.length === 0) {
      alert("Please paste some valid topic titles (at least one per line).");
      return;
    }

    setIngestStatus(`Batch uploading ${titles.length} topics into mock Prisma Postgres Engine...`);
    
    // Prepare topic array
    const topicsToUpload = titles.map(title => ({
      title,
      viralityScore: Math.floor(Math.random() * 15) + 83, // 83% - 98%
      cpmLevel: bulkCpm,
      priorityRating: bulkPriority,
      emotionType: "Intense Curiosity Loop"
    }));

    const result = await store.createTopicsBulk(topicsToUpload, bulkCategory);
    if (result.success) {
      setIngestStatus(`Successfully bulk-ingested ${result.count} solo creator progress cards into PostgreSQL database!`);
      setBulkInput("");
      setShowBulkCard(false);
    } else {
      setIngestStatus("Error processing bulk import.");
    }
  };

  // Mass Seed 100 Topics Generator
  const handleMassSeed100 = async () => {
    if (!confirm("Are you sure you want to mass-seed 100 high-CPM ready-to-track video niches across all categories? This will instantly populate your tracker checklist!")) {
      return;
    }

    setIngestStatus("Initializing mass TRANSACTION... Inserting 100 cinematic topic nodes into TopicDatabase table...");
    
    // 10 high-impact titles per category = 100 total
    const sampleTopicsList: Array<{ title: string; category: TopicCategory }> = [
      // Ancient Civilizations
      { title: "The Sumerian Tablets of Nippur Describing Cosmic Gateways", category: TopicCategory.ANCIENT_CIVILIZATIONS },
      { title: "Why Bronze Cranes are Pinned Inside Unopened Chinese Tombs", category: TopicCategory.ANCIENT_CIVILIZATIONS },
      { title: "The Forbidden Underground Cities Excluded from the Map of Sumeria", category: TopicCategory.ANCIENT_CIVILIZATIONS },
      { title: "The Labyrinth of Egypt: 3000 Rooms Herodotus Claimed to Witness", category: TopicCategory.ANCIENT_CIVILIZATIONS },
      { title: "The White Pyramid of Xi'an: Why China Forbids Satellite Photos", category: TopicCategory.ANCIENT_CIVILIZATIONS },
      { title: "The Liquid Mercury Moats Guarding Emperor Qin's Sarcophagus", category: TopicCategory.ANCIENT_CIVILIZATIONS },
      { title: "The Nan Madol Basalt Logs: Heavy Pillars Moved Over Open Reefs", category: TopicCategory.ANCIENT_CIVILIZATIONS },
      { title: "Why Rome Declared the Desert Temple of Ammon a Death Zone", category: TopicCategory.ANCIENT_CIVILIZATIONS },
      { title: "The Glass Castles of Scotland Built by Unregulated Thermite Melters", category: CategoryFallbackThemeKey(0) },
      { title: "The Missing Amber Room Vault: Lost Documents of the Romanov Crown", category: CategoryFallbackThemeKey(0) },

      // Ancient India
      { title: "The Iron Pillar of Delhi: Secret Ironworking Metallurgy That Defies Rusted Decay", category: TopicCategory.ANCIENT_INDIA },
      { title: "The Vimana Blueprint Text Confiscated from Mysore Palace Library", category: TopicCategory.ANCIENT_INDIA },
      { title: "The Double Pillars of Padmanabhaswamy and the Cobra Chamber Sealed by Mantra Sound", category: TopicCategory.ANCIENT_INDIA },
      { title: "The Submerged Gold Gate Spires of Dwarka Scanned by Acoustic Echo Sounders", category: TopicCategory.ANCIENT_INDIA },
      { title: "The Ellora Kailasa Temple: Monolith Carved Top-Down with 200,500 Tons of Basalt Excised", category: TopicCategory.ANCIENT_INDIA },
      { title: "The Sound-Resonant Musical Columns of Vittala Temple Humming at 432Hz", category: TopicCategory.ANCIENT_INDIA },
      { title: "The Hanging Pillar of Lepakshi: Why British Engineers Couldn't Knock It Loose", category: TopicCategory.ANCIENT_INDIA },
      { title: "The Mehrgarh Dental Drillers: 9000-Year-Old Obsidian Flint Sockets", category: TopicCategory.ANCIENT_INDIA },
      { title: "The Hidden Mercury Vapors Engine Drawings inside Samaranganasutradhara", category: TopicCategory.ANCIENT_INDIA },
      { title: "The Unmapped Stepwells of Gujarat Holding Astronomical Gears", category: TopicCategory.ANCIENT_INDIA },

      // Dark History
      { title: "The True Origin of Plague Masks and Hidden Hermetic Recipes", category: TopicCategory.DARK_HISTORY },
      { title: "Why King Charles VII Burned all Alchemical Logs of the Red Mercury Syndicate", category: TopicCategory.DARK_HISTORY },
      { title: "The Gilded Orphan Trains of 1880: Why Children Were Reset Off the Ledger", category: TopicCategory.DARK_HISTORY },
      { title: "Why Napoleon Sealed the Roman Crypts Containing Giant Skull Matrices", category: TopicCategory.DARK_HISTORY },
      { title: "The Yellow Fever Quarantine Fort That Vanished Off the Gulf Map", category: TopicCategory.DARK_HISTORY },
      { title: "The Lead Mask Slaying on Mount Vintem: Why Physics Manuals Were Found Nearby", category: TopicCategory.DARK_HISTORY },
      { title: "The Secret Almsgiver of Prague Who Traded clockwork for Human Hearts", category: TopicCategory.DARK_HISTORY },
      { title: "The Poison Gardens of Padua: Renaissance Plots That Defeated Arsenic Tests", category: TopicCategory.DARK_HISTORY },
      { title: "The Banned Mercury Cosmetics Used by the Elite of Venice", category: TopicCategory.DARK_HISTORY },
      { title: "Why Tudor Doctors Kept Unopened Sarcophagi for Powdered Medicine", category: TopicCategory.DARK_HISTORY },

      // Government Secrets
      { title: "The Underground Antiproton Generator Sealed Beneath the Nevada Salt Flats", category: TopicCategory.GOVERNMENT_SECRETS },
      { title: "Project Star Gate: The Classified 1983 Astral Coordinates of Martian Obelisks", category: TopicCategory.GOVERNMENT_SECRETS },
      { title: "The Acoustic Kitty Operations: Why CIA Micro-Wires Glitche-Out Near Embassy Gates", category: TopicCategory.GOVERNMENT_SECRETS },
      { title: "Project Iceworm: The Sub-Glacier Nuclear Silo Built under Greenland Bedrock", category: TopicCategory.GOVERNMENT_SECRETS },
      { title: "The Denver Terminal Murals: Allegorical Paint Spills with Coded Vault Paths", category: TopicCategory.GOVERNMENT_SECRETS },
      { title: "Why the National Park Service Controls the Hollow Sinks of Shenandoah", category: TopicCategory.GOVERNMENT_SECRETS },
      { title: "The Pine Gap Base Antenna Arrays Shrouded by High Voltage Electrostatic Domes", category: TopicCategory.GOVERNMENT_SECRETS },
      { title: "Project Sun Streak: Secret Remote Viewing Logs of Soviet Deep-Sub-Sea Anchors", category: TopicCategory.GOVERNMENT_SECRETS },
      { title: "The High-Frequency Buzzer Antenna UVB-76 Transmitting Military Hex Keys Since 1982", category: TopicCategory.GOVERNMENT_SECRETS },
      { title: "The Forbidden Vault Under the Lincoln Memorial Holding Original Cartography Seals", category: TopicCategory.GOVERNMENT_SECRETS },

      // Strange Disappearances
      { title: "The Lost Legions of Crassus That Reappeared Inside the Gobi Desert Caves", category: TopicCategory.STRANGE_DISAPPEARANCES },
      { title: "Why 40 Elite Arctic Sledgers Vanished Without Abandoning Their Loaded Packs", category: TopicCategory.STRANGE_DISAPPEARANCES },
      { title: "The Flannan Isle Lighthouse Mystery: Why the Table Was Left Set for Three", category: TopicCategory.STRANGE_DISAPPEARANCES },
      { title: "The Disappearance of the USS Cyclops: 300 Crew Sunk Without a Single Fuel Slip", category: TopicCategory.STRANGE_DISAPPEARANCES },
      { title: "Why Explorers of the Nahanni Valley are Found Decapitated Inside Sleep Sacks", category: TopicCategory.STRANGE_DISAPPEARANCES },
      { title: "The Angikuni Lake Incident: An Entire Inuit Village That Left Their Graves Empty", category: TopicCategory.STRANGE_DISAPPEARANCES },
      { title: "The Missing Deep-Sea Drilling Vessel That Deleted Its coordinates on Air", category: TopicCategory.STRANGE_DISAPPEARANCES },
      { title: "The Vanished Colony of Roanoke: The Single Carving That Guarded the Sand Reef", category: TopicCategory.STRANGE_DISAPPEARANCES },
      { title: "The Deep-Space Satellite ‘Vela’ That Recorded Unregistered Lightning Flashes Over Empty Water", category: TopicCategory.STRANGE_DISAPPEARANCES },
      { title: "The Air Force Patrol Flight 19 Lost in the Saturated Radio Domes", category: TopicCategory.STRANGE_DISAPPEARANCES },

      // Secret Societies
      { title: "The Alchemical Guild of Dresden That Secretly Financed the Industrial Clockwork", category: TopicCategory.SECRET_SOCIETIES },
      { title: "The Ritual of the Crimson Cloaks: How Medieval Cryptographers Scripted Modern Central Banking", category: TopicCategory.SECRET_SOCIETIES },
      { title: "The Rosicrucian Copper Plates: Hidden Hydraulic Blueprints Found inside Altdorf Wall", category: TopicCategory.SECRET_SOCIETIES },
      { title: "The Skull & Bones Tomb: The Secret Cartography Chest Recovered from Tomb 322", category: TopicCategory.SECRET_SOCIETIES },
      { title: "The Order of Nine Unknown Men Who Guard Ancient Indian Weapons", category: TopicCategory.SECRET_SOCIETIES },
      { title: "The Carbonari Spark Syndicate: Secret Codes Written in Charcoal Wagons", category: TopicCategory.SECRET_SOCIETIES },
      { title: "The Knights Templar Fleet That Vanished to La Rochelle with Silver Bars", category: TopicCategory.SECRET_SOCIETIES },
      { title: "The Bavarian Illuminate Code Found inside the Unopened Desk of King Ludwig II", category: TopicCategory.SECRET_SOCIETIES },
      { title: "The Hermetic Order of the Golden Dawn: Secret Astral Projection Protocols", category: TopicCategory.SECRET_SOCIETIES },
      { title: "The Thule Society Artifact Cabinets Recovered from the Munich Brewery Crypt", category: TopicCategory.SECRET_SOCIETIES },

      // Lost Technologies
      { title: "The Flexible Glass Formula of Rome Decapitated to Protect the Golden Standard", category: TopicCategory.LOST_TECHNOLOGIES },
      { title: "Greek Fire: The Secrets of the Unquenchable Naphtha Syphons That Burned Undersea", category: TopicCategory.LOST_TECHNOLOGIES },
      { title: "The Antikythera Mechanism: Differential Gears Built 1000 Years Before European Clockmakers", category: TopicCategory.LOST_TECHNOLOGIES },
      { title: "The Damascus Steel Super-Plasticity Formula: Carbon Nanotubes Found inside 12th Century Blades", category: TopicCategory.LOST_TECHNOLOGIES },
      { title: "The Starlite Shield Compound That Withstood 10,000 Degrees Celsius Nuclear Heat", category: TopicCategory.LOST_TECHNOLOGIES },
      { title: "The Wardenclyffe Oscillators: Nikola Tesla's Secret Earth Resonators That Lit the Sand", category: TopicCategory.LOST_TECHNOLOGIES },
      { title: "The Keely Engine: The Vibratory Generator That Fractured Granite Blocks", category: TopicCategory.LOST_TECHNOLOGIES },
      { title: "The Coral Castle Hydraulic Lever System Built by One 100lb Man in Secret", category: TopicCategory.LOST_TECHNOLOGIES },
      { title: "The Roman Concrete Formula of Pozzolana Ash Self-Healing via Lime Clasts", category: TopicCategory.LOST_TECHNOLOGIES },
      { title: "The Chronovisor: The Vatican Machine Rumored to Record Historic Soundwaves", category: TopicCategory.LOST_TECHNOLOGIES },

      // Hidden Underground Places
      { title: "The Silent Shafts of Derinkuyu: Why 20,005 Inhabitants Suddenly Blocked the Stone Doors", category: TopicCategory.HIDDEN_UNDERGROUND_PLACES },
      { title: "The Mammoth Caves Forbidden Sector: Why the US Forestry Service Fenced the Bottom Sinks", category: TopicCategory.HIDDEN_UNDERGROUND_PLACES },
      { title: "The Grand Canyon Egyptian Vault: The Suppressed 1909 Smithsonian Caves Near El Tovar", category: TopicCategory.HIDDEN_UNDERGROUND_PLACES },
      { title: "The Secret Underground Subway of New York That Stretched 4 Blocks in 1870", category: TopicCategory.HIDDEN_UNDERGROUND_PLACES },
      { title: "The Subterranean Sarcophagi of Saqqara: 24 Black Granite Boxes Weighing 70 Tons Each", category: TopicCategory.HIDDEN_UNDERGROUND_PLACES },
      { title: "The Catacombs of Odessa: The 2500 Kilometer Labyrinth Where Explorers Still Get Lost", category: TopicCategory.HIDDEN_UNDERGROUND_PLACES },
      { title: "The Moscow Metro-2: The Deep-Cover Nuclear Train Line 100 Meters Beneath the Kreml", category: TopicCategory.HIDDEN_UNDERGROUND_PLACES },
      { title: "The Hidden Void inside the Great Pyramid Detected by Cosmic Ray Muon Radiography", category: TopicCategory.HIDDEN_UNDERGROUND_PLACES },
      { title: "The Secret Nazi Lab Built inside the Owl Mountains Sielsk Project Riese", category: TopicCategory.HIDDEN_UNDERGROUND_PLACES },
      { title: "The Under-Water Sink Tunnel of Lake Baikal Where Unregistered Pulsars Originate", category: TopicCategory.HIDDEN_UNDERGROUND_PLACES },

      // Cold War Mysteries
      { title: "Station Numbers: The Russian Polarity Towers Transmitting Coordinates Since 1972", category: TopicCategory.COLD_WAR_MYSTERIES },
      { title: "The Soviet Borehole Incident in Murmansk: What Acoustic Sensors Recorded at 12,000 Meters", category: TopicCategory.COLD_WAR_MYSTERIES },
      { title: "The Dyatlov Pass Mystery: Why the Tent Was Slashed Open From the Inside Out", category: TopicCategory.COLD_WAR_MYSTERIES },
      { title: "The Echo II Submarines Meltdowns Covered by the Baltic Mist", category: TopicCategory.COLD_WAR_MYSTERIES },
      { title: "The Duga Radar Array: The Terrifying Radio 'Woodpecker' That Jammed Global Telephony", category: TopicCategory.COLD_WAR_MYSTERIES },
      { title: "The Missing B-52 Bomber Payload Locked in Greenland Ice Since 1968", category: TopicCategory.COLD_WAR_MYSTERIES },
      { title: "The Secret Command Center Built inside Mount Yamantau, Russia", category: TopicCategory.COLD_WAR_MYSTERIES },
      { title: "The Murmansk Vault 803: Missing Red Mercury Batteries Recovered in the Taiga", category: TopicCategory.COLD_WAR_MYSTERIES },
      { title: "The US Satellite ‘Corona’ That Spied Unregistered Concrete Megastructures in Baikonur", category: TopicCategory.COLD_WAR_MYSTERIES },
      { title: "The Red Navy Acoustic Intercept Project That Logged ‘The Bloop’ First", category: TopicCategory.COLD_WAR_MYSTERIES },

      // Mysterious Maps
      { title: "The Chinese Stone Globe of 1418 Showing Coastal America 100 Years Early", category: TopicCategory.MYSTERIOUS_MAPS },
      { title: "The Byzantine Portolan Charts That Detail Ancient Seabeds Exposing Pre-Deluge Landbridges", category: TopicCategory.MYSTERIOUS_MAPS },
      { title: "The Piri Reis Map of 1513 Showing accurate Queen Maud Land Antarctica Without Ice", category: TopicCategory.MYSTERIOUS_MAPS },
      { title: "The Waldseemuller World Map: The Impossible 1507 Chart Detailing the Pacific Canyon", category: TopicCategory.MYSTERIOUS_MAPS },
      { title: "The Hereford Mappa Mundi: Why the Garden of Eden is Shrouded in High Iron Walls", category: TopicCategory.MYSTERIOUS_MAPS },
      { title: "The Vinland Map: Is the Norse Expedition Ink 500 Years Ahead of Titanium Extraction?", category: TopicCategory.MYSTERIOUS_MAPS },
      { title: "The Urbano Monte Sphere of 1587 Representing Flying Air Galleons over Argentina", category: TopicCategory.MYSTERIOUS_MAPS },
      { title: "The Banned Map in the Vatican Archives That Shows Pre-Glacial Coastlines", category: TopicCategory.MYSTERIOUS_MAPS },
      { title: "The Catalan Atlas of 1375: The Legendary Empire of Mansa Musa Depicted with Gold Scepters", category: TopicCategory.MYSTERIOUS_MAPS },
      { title: "The Map of Oronteus Finaeus of 1531 Showing Flowing Rivers of South Polar Basin", category: TopicCategory.MYSTERIOUS_MAPS }
    ];

    // Build formal topics array
    const topicsToUpload = sampleTopicsList.map((st, idx) => ({
      title: st.title,
      viralityScore: Math.floor(Math.random() * 12) + 88, // 88% - 99%
      cpmLevel: (idx % 4 === 0) ? CpmLevel.ULTRA : (idx % 3 === 0) ? CpmLevel.HIGH : CpmLevel.MEDIUM,
      priorityRating: (idx % 5 === 0) ? PriorityLevel.CRITICAL : PriorityLevel.HIGH,
      emotionType: "Atmospheric Panic & Suspense"
    }));

    // Trigger sequential uploads to DB path or let the batch endpoint handle categories
    // To do it super fast, we can call the bulk-create partition sequentially for each category domain,
    // or group them by category and upload.
    let countTotal = 0;
    const categoriesList = Object.values(TopicCategory);
    for (const cat of categoriesList) {
      const grouped = topicsToUpload.filter((t, index) => sampleTopicsList[index].category === cat);
      const res = await store.createTopicsBulk(grouped, cat);
      if (res.success) {
        countTotal += res.count;
      }
    }

    setIngestStatus(`Success! Instantly transaction-registered [${countTotal} High-CPM Topics] across all categories! You now have a complete solo creator checklist database to track.`);
  };

  // Helper function to resolve category index safely
  function CategoryFallbackThemeKey(index: number): TopicCategory {
    const cats = Object.values(TopicCategory);
    return cats[index % cats.length];
  }

  const handleConvertTopic = async (topic: TopicDatabase) => {
    try {
      await store.convertTopic(topic.id);
      setIngestStatus(`Spawned video project draft for: "${topic.title}"! Track progression stage inside Video Projects tab.`);
    } catch (err: any) {
      alert(`Failed to translate model node: ${err.message}`);
    }
  };

  // Resolve matching video stage
  const getTopicProgress = (topicId: string) => {
    const matchingVideo = store.videos.find(v => v.topicId === topicId);
    if (!matchingVideo) {
      return {
        stage: "Not Started",
        isDone: false,
        stageValue: "NOT_STARTED" as const,
        css: "bg-slate-100 text-slate-500 border-slate-200"
      };
    }

    if (matchingVideo.stage === ProductionStage.PUBLISHED) {
      return {
        stage: "Uploaded & Live 🎉",
        isDone: true,
        stageValue: "PUBLISHED" as const,
        videoLink: matchingVideo.id,
        views: matchingVideo.views,
        earnings: matchingVideo.earnings,
        css: "bg-emerald-100 text-emerald-800 border-emerald-200"
      };
    }

    const stageMap: Record<ProductionStage, string> = {
      [ProductionStage.IDEATION]: "1. Ideation",
      [ProductionStage.RESEARCH]: "2. Researching",
      [ProductionStage.SCRIPTING]: "3. Writing Script",
      [ProductionStage.VOICEOVER]: "4. AI Voiceover Recording",
      [ProductionStage.EDITING]: "5. B-Roll Video Editing",
      [ProductionStage.THUMBNAIL]: "6. Designing Thumbnail",
      [ProductionStage.READY_TO_UPLOAD]: "7. Ready to Upload",
      [ProductionStage.PUBLISHED]: "8. Uploaded & Live",
    };

    return {
      stage: stageMap[matchingVideo.stage] || matchingVideo.stage,
      isDone: false,
      stageValue: matchingVideo.stage,
      id: matchingVideo.id,
      css: "bg-indigo-50 text-indigo-700 border-indigo-150 animate-pulse"
    };
  };

  // Quick action: fast increment topic video production stage right from the list!
  const handleQuickAdvanceStage = async (topicId: string, currentStageValue: string | ProductionStage) => {
    const matchingVideo = store.videos.find(v => v.topicId === topicId);
    if (!matchingVideo) {
      // Not started -> conversion trigger
      await store.convertTopic(topicId);
      return;
    }

    const stagesOrdered = Object.values(ProductionStage);
    const currentIndex = stagesOrdered.indexOf(matchingVideo.stage);
    if (currentIndex < stagesOrdered.length - 1) {
      const nextStage = stagesOrdered[currentIndex + 1];
      await store.updateVideo(matchingVideo.id, { stage: nextStage });
    }
  };

  // Filter logic
  const filteredTopics = store.topics.filter(topic => {
    // 1. Category filter
    if (activeCategory !== "ALL" && topic.category !== activeCategory) return false;

    // 2. Status filter
    const progress = getTopicProgress(topic.id);
    if (activeFilterStatus === "PENDING" && topic.isConverted) return false;
    if (activeFilterStatus === "PRODUCTION" && (!topic.isConverted || progress.stageValue === ProductionStage.PUBLISHED)) return false;
    if (activeFilterStatus === "DONE" && progress.stageValue !== ProductionStage.PUBLISHED) return false;

    // 3. Search query
    if (searchQuery.trim()) {
      return topic.title.toLowerCase().includes(searchQuery.toLowerCase());
    }

    return true;
  });

  // Calculate statistics across complete user topic databases
  const totalTopicsCount = store.topics.length;
  const completedCount = store.topics.filter(t => getTopicProgress(t.id).stageValue === ProductionStage.PUBLISHED).length;
  const inProductionCount = store.topics.filter(t => t.isConverted && getTopicProgress(t.id).stageValue !== ProductionStage.PUBLISHED).length;
  const notStartedCount = store.topics.filter(t => !t.isConverted).length;

  const progressPercentage = totalTopicsCount > 0 
    ? Math.round((completedCount / totalTopicsCount) * 100) 
    : 0;

  return (
    <div className="space-y-6" id="kmu-solo-tracker-workspace">
      
      {/* 🚀 Active Milestone Track Status Bar for Solo Creator */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-slate-900 text-sm tracking-wide uppercase flex items-center">
              <ListChecks className="w-5 h-5 text-blue-600 mr-2" />
              Solo Creator 100-Topic Progress Checklist
            </h2>
            <p className="text-xs text-slate-500">
              Easily track high-CPM faceless video status on every topic mapping from ideation to live published ad yield.
            </p>
          </div>
          <div className="flex items-center space-x-3 shrink-0">
            <button
              onClick={() => setShowBulkCard(!showBulkCard)}
              className="px-3.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Bulk Paste up to 100 Topics</span>
            </button>
            <button
              onClick={handleMassSeed105 => handleMassSeed100()}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center space-x-1.5 cursor-pointer shadow-xs"
              title="Populates full-sized 100 faceless topics inside your postgres ORM state"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span>⚡ Reset & Seed 100 Trackers</span>
            </button>
          </div>
        </div>

        {/* Solo Creator Progress KPIs Rows */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-5 pt-5 border-t border-slate-100">
          <div className="bg-slate-50 border border-slate-160 rounded-xl p-4 text-center">
            <span className="text-[10px] text-slate-400 block font-mono font-bold tracking-wider">TRACKED TOPICS</span>
            <div className="font-display font-extrabold text-2xl text-slate-800 mt-1">{totalTopicsCount}</div>
            <span className="text-[9px] text-slate-500">In database pool</span>
          </div>

          <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4 text-center">
            <span className="text-[10px] text-amber-550 block font-mono font-bold tracking-wider">⏳ NOT STARTED</span>
            <div className="font-display font-extrabold text-2xl text-amber-700 mt-1">{notStartedCount}</div>
            <span className="text-[9px] text-amber-600">Pending conversion</span>
          </div>

          <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 text-center">
            <span className="text-[10px] text-indigo-550 block font-mono font-bold tracking-wider">🛠️ IN PRODUCTION</span>
            <div className="font-display font-extrabold text-2xl text-indigo-700 mt-1">{inProductionCount}</div>
            <span className="text-[9px] text-indigo-600">Active workflows</span>
          </div>

          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 text-center">
            <span className="text-[10px] text-emerald-550 block font-mono font-bold tracking-wider">🎉 COMPLETED & DONE</span>
            <div className="font-display font-extrabold text-2xl text-emerald-700 mt-1">{completedCount}</div>
            <span className="text-[9px] text-emerald-600">Published on YouTube</span>
          </div>
        </div>

        {/* Progress percent line bar */}
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Project Completed Target Ratio:</span>
            <span className="font-mono font-bold text-emerald-600">
              {completedCount} / {totalTopicsCount} Completed ({progressPercentage}%)
            </span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
            <div 
              style={{ width: `${progressPercentage}%` }} 
              className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all duration-500"
            />
          </div>
        </div>
      </div>

      {/* 📋 Bulk Copy-Paste Topic Registration Drawer */}
      {showBulkCard && (
        <form onSubmit={handleBulkUpload} className="bg-white border-2 border-indigo-200 rounded-xl p-6 shadow-sm space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center">
              <Upload className="w-4 h-4 mr-2 text-indigo-600" />
              Simultaneously Paste 10 to 100 Custom Viral Topic Ideas
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">Prisma Bulk Mapping Engine</span>
          </div>
          
          <p className="text-xs text-slate-500">
            Type or paste your topic titles below. Write <strong>one topic title per line</strong>. We will instantly batch-insert them into your local workspace.
          </p>

          <textarea
            rows={5}
            required
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
            placeholder="e.g.&#10;The Secret Vault under Sphinx Chambers&#10;How Bronze Alloys Melted Under the Desert Sun&#10;The Real Story Behind the Murmansk Deep Radio signals"
            className="w-full p-3 font-mono text-xs border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-indigo-500 leading-relaxed"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[10px] font-mono font-bold text-slate-500 uppercase block mb-1">ASSIGN CATEGORY</label>
              <select
                value={bulkCategory}
                onChange={(e) => setBulkCategory(e.target.value as TopicCategory)}
                className="w-full text-xs p-2 rounded-lg bg-white border border-slate-200 cursor-pointer font-semibold outline-none"
              >
                {Object.values(TopicCategory).map(cat => (
                  <option key={cat} value={cat}>{cat.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="text-[10px] font-mono font-bold text-slate-500 uppercase block mb-1">SET METRIC CPM LEVEL</label>
              <select
                value={bulkCpm}
                onChange={(e) => setBulkCpm(e.target.value as CpmLevel)}
                className="w-full text-xs p-2 rounded-lg bg-white border border-slate-200 cursor-pointer font-semibold outline-none"
              >
                {Object.values(CpmLevel).map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono font-bold text-slate-500 uppercase block mb-1">IMPORT PRIORITY RATING</label>
              <select
                value={bulkPriority}
                onChange={(e) => setBulkPriority(e.target.value as PriorityLevel)}
                className="w-full text-xs p-2 rounded-lg bg-white border border-slate-200 cursor-pointer font-semibold outline-none"
              >
                {Object.values(PriorityLevel).map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setShowBulkCard(false)}
              className="px-3.5 py-1.5 rounded bg-slate-100 hover:bg-slate-250 text-slate-705 text-xs font-semibold cursor-pointer"
            >
              Cancel Draw
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
            >
              Batch Transaction Seed
            </button>
          </div>
        </form>
      )}

      {/* 🔍 Filter & Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-3xs">
        
        {/* Left Side: Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search topic or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg outline-none focus:border-blue-500"
          />
        </div>

        {/* Middle: Category select dropdown */}
        <div className="w-full md:w-auto flex items-center space-x-2">
          <span className="text-[10px] font-mono uppercase text-slate-400 whitespace-nowrap hidden sm:inline">Niche Group:</span>
          <select
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value as TopicCategory | "ALL")}
            className="text-xs p-2 rounded-lg bg-white border border-slate-200 outline-none cursor-pointer font-semibold w-full md:w-56"
          >
            <option value="ALL">📋 All Categories</option>
            {Object.values(TopicCategory).map(cat => (
              <option key={cat} value={cat}>{cat.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>

        {/* Right Side: Gemini Scraper seeder trigger */}
        <div className="shrink-0 flex items-center space-x-2 w-full md:w-auto">
          <button
            onClick={handleAiIngest}
            disabled={store.isIngestingAI}
            className="w-full md:w-auto px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-300 text-white text-xs font-bold transition-all flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{store.isIngestingAI ? "Generating Ideas..." : "Generate Category Ideas with Gemini"}</span>
          </button>
        </div>

      </div>

      {/* Ingest Status message log */}
      {ingestStatus && (
        <div className="p-3.5 bg-blue-50 border border-blue-200 text-blue-800 rounded-lg text-xs font-mono tracking-wide animate-fade-in flex items-center justify-between">
          <span>{ingestStatus}</span>
          <button onClick={() => setIngestStatus(null)} className="text-[10px] underline hover:text-blue-900 ml-3">clear</button>
        </div>
      )}

      {/* 🗂️ Checklist Tracker Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
        
        {/* Status filters horizontal bar */}
        <div className="p-2 border-b border-slate-200 bg-slate-50 flex items-center justify-between flex-wrap gap-2">
          
          <div className="flex items-center space-x-1">
            {[
              { id: "ALL" as const, label: "All Items", count: totalTopicsCount },
              { id: "PENDING" as const, label: "Not Started", count: notStartedCount, color: "text-amber-600 hover:bg-amber-100" },
              { id: "PRODUCTION" as const, label: "In Production", count: inProductionCount, color: "text-indigo-600 hover:bg-indigo-100" },
              { id: "DONE" as const, label: "Done / Published", count: completedCount, color: "text-emerald-600 hover:bg-emerald-100" },
            ].map(tab => {
              const isActive = activeFilterStatus === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveFilterStatus(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center space-x-1.5 ${
                    isActive
                      ? "bg-slate-900 text-white shadow-xs"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`px-1.5 py-0.2 rounded-full text-[9px] ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-200 text-slate-800"
                  } font-mono font-bold`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-[10px] font-mono text-slate-400 px-2 block">
            Filter Results: {filteredTopics.length} Matched Topic Nodes
          </p>
        </div>

        {/* Progress Grid List */}
        <div className="divide-y divide-slate-150 overflow-x-auto min-w-full">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100/70 border-b border-slate-200 font-mono text-[9px] text-slate-500 uppercase tracking-wider">
                <th className="p-4 w-12 text-center">No.</th>
                <th className="p-4">Cinematic Topic Title</th>
                <th className="p-4">Niche Domain</th>
                <th className="p-4 text-center">Virality Score</th>
                <th className="p-4">Est. CPM Level</th>
                <th className="p-4 text-center">Video Production Progress State</th>
                <th className="p-4 text-right">Quick Control Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTopics.map((topic, index) => {
                const progress = getTopicProgress(topic.id);
                return (
                  <tr 
                    key={topic.id} 
                    className={`hover:bg-slate-50/50 transition-colors ${
                      progress.isDone ? "bg-emerald-50/10" : ""
                    }`}
                  >
                    {/* Index order */}
                    <td className="p-4 text-center font-mono text-slate-400 font-bold border-r border-slate-100">
                      {index + 1}
                    </td>

                    {/* Topic Title with details */}
                    <td className="p-4 max-w-sm sm:max-w-md">
                      <div>
                        <h4 className={`font-semibold tracking-tight text-slate-800 text-[13px] ${
                          progress.isDone ? "line-through text-slate-400" : ""
                        }`}>
                          {topic.title}
                        </h4>
                        <div className="flex items-center space-x-3 mt-1.5 text-[9px] font-mono text-slate-400">
                          <span>ID: {topic.id}</span>
                          <span>•</span>
                          <span className="italic text-slate-500">Emotion: {topic.emotionType}</span>
                        </div>
                      </div>
                    </td>

                    {/* Category Label */}
                    <td className="p-4 font-mono text-[10px] text-slate-600">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-150 text-[10px] uppercase tracking-wide">
                        {topic.category.replace(/_/g, ' ')}
                      </span>
                    </td>

                    {/* Virality score indicator */}
                    <td className="p-4 text-center">
                      <div className="inline-block">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          topic.viralityScore >= 92
                            ? "bg-rose-100 text-rose-800 border border-rose-200"
                            : "bg-blue-100 text-blue-800 border border-blue-200"
                        }`}>
                          🔥 {topic.viralityScore}% Yield
                        </span>
                      </div>
                    </td>

                    {/* CPM Rating */}
                    <td className="p-4 font-mono text-slate-700 font-bold">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${
                        topic.cpmLevel === CpmLevel.ULTRA 
                          ? "bg-purple-100 text-purple-800 font-extrabold"
                          : topic.cpmLevel === CpmLevel.HIGH
                            ? "bg-amber-100 text-amber-800 font-bold"
                            : "bg-slate-150 text-slate-705"
                      }`}>
                        {topic.cpmLevel} tier
                      </span>
                    </td>

                    {/* Production state column */}
                    <td className="p-4 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <span className={`px-2.5 py-1 rounded-md border text-[11px] font-bold flex items-center space-x-1.5 ${progress.css}`}>
                          {progress.isDone ? (
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                          ) : progress.stageValue === "NOT_STARTED" ? (
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            <RefreshCw className="w-3 font-semibold text-indigo-700 animate-spin mr-1" />
                          )}
                          <span>{progress.stage}</span>
                        </span>
                        
                        {progress.isDone && progress.views !== undefined && (
                          <span className="text-[9px] text-emerald-600 font-mono font-semibold block mt-1">
                            {progress.views.toLocaleString()} views • est. ${progress.earnings?.toFixed(2)} ad profit
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Interactive quick action toggle buttons */}
                    <td className="p-4 text-right border-l border-slate-100">
                      <div className="flex items-center justify-end space-x-2">
                        {progress.stageValue === "NOT_STARTED" ? (
                          <button
                            onClick={() => handleConvertTopic(topic)}
                            className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] transition-colors inline-flex items-center space-x-1 shadow-3xs cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Convert to Draft</span>
                          </button>
                        ) : progress.stageValue === ProductionStage.PUBLISHED ? (
                          <span className="text-emerald-700 text-[10px] font-mono font-bold flex items-center bg-emerald-50 border border-emerald-100 px-2 py-1 rounded">
                            <CheckCircle className="w-3 h-3 mr-1 text-emerald-600" /> Done & Live
                          </span>
                        ) : (
                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => store.setActiveTab("pipeline")}
                              className="p-1 px-2 rounded bg-slate-150 text-slate-655 hover:bg-slate-205 transition-colors text-[10px] font-mono flex items-center space-x-1"
                              title="Refine layout/script details inside Video Projects Stage board"
                            >
                              <span>Open Stage Block</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </button>
                            <button
                              onClick={() => handleQuickAdvanceStage(topic.id, progress.stageValue)}
                              className="px-2.5 py-1 rounded bg-indigo-650 text-indigo-700 hover:bg-indigo-150 font-semibold text-[10px] border border-indigo-200 transition-all cursor-pointer flex items-center space-x-0.5"
                              title="Directly advances this video project to the next studio production step!"
                            >
                              <span>Next Step</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredTopics.length === 0 && (
            <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center">
              <Layers className="w-11 h-11 mb-2 text-slate-300 animate-pulse" />
              <h3 className="text-xs font-semibold text-slate-700">No tracked items match filter</h3>
              <p className="max-w-md text-[11px] text-slate-550 mt-1 leading-snug">
                Try toggling category tags on search input, pasting custom videos with the Bulk Upload drawer, or click 'Reset & Seed 100 Trackers' to instantly bootstrap.
              </p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
