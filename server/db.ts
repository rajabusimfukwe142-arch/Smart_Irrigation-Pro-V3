import fs from "fs";
import path from "path";
import crypto from "crypto";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const SQLITE_FILE = path.join(DATA_DIR, "sqlite.db");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Database Interfaces
export interface DbUser {
  id: string;
  username: string;
  passwordHash: string;
  salt: string;
  name: string;
  phone: string;
  role: string;
  email: string;
  region: string;
  adminId?: string;
}

export interface DbFarmer {
  id: number;
  userId: string;
  name: string;
  phone: string;
  region: string;
  district: string;
  village: string;
  latitude: number;
  longitude: number;
  registeredDate: string;
}

export interface DbCrop {
  id: number;
  userId: string;
  farmerId: number;
  cropName: string;
  variety: string;
  plantingDate: string;
  daysAfterPlanting: number;
  areaHa: number;
  irrigationMethod: string;
  growthStage: string;
  moisture: number;
  moistureThreshold?: number;
  region?: string;
  district?: string;
  ward?: string;
  village?: string;
  latitude?: number;
  longitude?: number;
  soilType?: string;
  waterSource?: string;
  sensorConnected?: any;
  farmName?: string;
  soilPh?: number;
  soilN?: number;
  soilP?: number;
  soilK?: number;
  soilOm?: number;
}

export interface DbSchedule {
  id: number;
  userId: string;
  cropId: number;
  date: string;
  daysAfterPlanting: number;
  kc: number;
  eto: number;
  etc: number;
  netIrrigation: number;
  grossIrrigation: number;
  rainAdjustment: number;
  status: 'PENDING' | 'COMPLETED';
}

export interface DbAiRecommendation {
  id: string;
  cropId: number;
  date: string;
  advice: string;
  forecastRain: number;
  moisture: number;
}

export interface DbSimulatedSms {
  id: string;
  phone: string;
  message: string;
  timestamp: string;
  reason: string;
}

export interface DbMarketPrice {
  id?: number;
  cropName: string;
  marketName: string;
  pricePerKg: number;
  updatedAt: string;
}

export interface DbExpense {
  id?: number;
  userId: string;
  farmerId: number;
  cropId?: number;
  category: string;
  amount: number;
  description?: string;
  date: string;
}

export interface DbHarvest {
  id?: number;
  userId: string;
  farmerId: number;
  cropId: number;
  season: string;
  areaHa: number;
  quantityHarvested: number;
  revenue: number;
  expenses: number;
  profit: number;
  date: string;
}

export interface DbDisease {
  id?: number;
  userId: string;
  farmerId: number;
  cropId?: number;
  diseaseName: string;
  diagnosis: string;
  remedy: string;
  prevention: string;
  date: string;
}

export interface DbFarmerGroup {
  id?: number;
  userId: string;
  groupName: string;
  description?: string;
  village: string;
  memberCount: number;
}

export interface DbFarmerGroupMember {
  id?: number;
  groupId: number;
  farmerId: number;
}

export interface DbNotification {
  id?: number;
  userId: string;
  title: string;
  message: string;
  type: string;
  read: number;
  date: string;
}

export interface DbWeatherAlert {
  id?: number;
  region: string;
  title: string;
  message: string;
  severity: string;
  date: string;
}

export interface DbSoilTest {
  id?: number;
  userId: string;
  farmerId: number;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  moisture: number;
  recommendation?: string;
  date: string;
}

export interface DbLivestock {
  id?: number;
  userId: string;
  farmerId: number;
  animalType: string;
  breed?: string;
  count: number;
  healthStatus: string;
  notes?: string;
  date: string;
}

export interface DatabaseSchema {
  users: DbUser[];
  farmers: DbFarmer[];
  crops: DbCrop[];
  schedules: DbSchedule[];
  aiRecommendations: DbAiRecommendation[];
  simulatedSms?: DbSimulatedSms[];
}

// Initialize SQLite database connection
function deleteCorruptedDbFiles() {
  console.warn("Deleting corrupted/malformed SQLite database files...");
  try {
    if (fs.existsSync(SQLITE_FILE)) {
      fs.unlinkSync(SQLITE_FILE);
    }
    const walFile = `${SQLITE_FILE}-wal`;
    const shmFile = `${SQLITE_FILE}-shm`;
    const journalFile = `${SQLITE_FILE}-journal`;
    if (fs.existsSync(walFile)) {
      try { fs.unlinkSync(walFile); } catch {}
    }
    if (fs.existsSync(shmFile)) {
      try { fs.unlinkSync(shmFile); } catch {}
    }
    if (fs.existsSync(journalFile)) {
      try { fs.unlinkSync(journalFile); } catch {}
    }
  } catch (err) {
    console.error("Error unlinking database files:", err);
  }
}

function initializeDb() {
  let dbInstance: Database.Database;
  try {
    dbInstance = new Database(SQLITE_FILE);
    dbInstance.pragma("journal_mode = WAL");
  } catch (error: any) {
    console.error("SQLite initial connection failed, likely due to corruption:", error);
    deleteCorruptedDbFiles();
    dbInstance = new Database(SQLITE_FILE);
    dbInstance.pragma("journal_mode = WAL");
  }

  const runSetup = (db: Database.Database) => {
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        passwordHash TEXT NOT NULL,
        salt TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT,
        role TEXT,
        email TEXT,
        region TEXT,
        adminId TEXT
      );

      CREATE TABLE IF NOT EXISTS farmers (
        id INTEGER PRIMARY KEY,
        userId TEXT NOT NULL,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        region TEXT,
        district TEXT,
        village TEXT,
        latitude REAL,
        longitude REAL,
        registeredDate TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS crops (
        id INTEGER PRIMARY KEY,
        userId TEXT NOT NULL,
        farmerId INTEGER NOT NULL,
        cropName TEXT NOT NULL,
        variety TEXT,
        plantingDate TEXT NOT NULL,
        daysAfterPlanting INTEGER NOT NULL,
        areaHa REAL NOT NULL,
        irrigationMethod TEXT,
        growthStage TEXT,
        moisture INTEGER NOT NULL,
        moistureThreshold INTEGER DEFAULT 40,
        region TEXT,
        district TEXT,
        ward TEXT,
        village TEXT,
        latitude REAL,
        longitude REAL,
        soilType TEXT,
        waterSource TEXT,
        sensorConnected INTEGER DEFAULT 0,
        farmName TEXT,
        soilPh REAL,
        soilN REAL,
        soilP REAL,
        soilK REAL,
        soilOm REAL
      );

      CREATE TABLE IF NOT EXISTS schedules (
        id INTEGER PRIMARY KEY,
        userId TEXT NOT NULL,
        cropId INTEGER NOT NULL,
        date TEXT NOT NULL,
        daysAfterPlanting INTEGER NOT NULL,
        kc REAL NOT NULL,
        eto REAL NOT NULL,
        etc REAL NOT NULL,
        netIrrigation REAL NOT NULL,
        grossIrrigation REAL NOT NULL,
        rainAdjustment REAL NOT NULL,
        status TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS aiRecommendations (
        id TEXT PRIMARY KEY,
        cropId INTEGER NOT NULL,
        date TEXT NOT NULL,
        advice TEXT NOT NULL,
        forecastRain REAL NOT NULL,
        moisture REAL NOT NULL
      );

      CREATE TABLE IF NOT EXISTS simulatedSms (
        id TEXT PRIMARY KEY,
        phone TEXT NOT NULL,
        message TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        reason TEXT
      );

      CREATE TABLE IF NOT EXISTS market_prices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cropName TEXT NOT NULL,
        marketName TEXT NOT NULL,
        pricePerKg REAL NOT NULL,
        updatedAt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS expenses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        farmerId INTEGER NOT NULL,
        cropId INTEGER,
        category TEXT NOT NULL,
        amount REAL NOT NULL,
        description TEXT,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS harvests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        farmerId INTEGER NOT NULL,
        cropId INTEGER NOT NULL,
        season TEXT NOT NULL,
        areaHa REAL NOT NULL,
        quantityHarvested REAL NOT NULL,
        revenue REAL NOT NULL,
        expenses REAL NOT NULL,
        profit REAL NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS diseases (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        farmerId INTEGER NOT NULL,
        cropId INTEGER,
        identifiedPlant TEXT,
        diseaseName TEXT NOT NULL,
        cause TEXT,
        diagnosis TEXT NOT NULL,
        remedy TEXT NOT NULL,
        prevention TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS farmer_groups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        groupName TEXT NOT NULL,
        description TEXT,
        village TEXT NOT NULL,
        memberCount INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS farmer_group_members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        groupId INTEGER NOT NULL,
        farmerId INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        type TEXT NOT NULL,
        read INTEGER DEFAULT 0,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS weather_alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        region TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        severity TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS soil_tests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        farmerId INTEGER NOT NULL,
        ph REAL NOT NULL,
        nitrogen REAL NOT NULL,
        phosphorus REAL NOT NULL,
        potassium REAL NOT NULL,
        moisture REAL NOT NULL,
        recommendation TEXT,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS livestock (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT NOT NULL,
        farmerId INTEGER NOT NULL,
        animalType TEXT NOT NULL,
        breed TEXT,
        count INTEGER NOT NULL,
        healthStatus TEXT NOT NULL,
        notes TEXT,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        message TEXT NOT NULL,
        date TEXT NOT NULL,
        status TEXT DEFAULT 'PENDING'
      );
    `);

    // Table migrations for existing databases
    try {
      db.exec("ALTER TABLE users ADD COLUMN adminId TEXT");
    } catch (e) {
      // column already exists
    }

    try {
      db.exec("ALTER TABLE crops ADD COLUMN moistureThreshold INTEGER DEFAULT 40");
    } catch (e) {
      // column already exists
    }

    try { db.exec("ALTER TABLE crops ADD COLUMN region TEXT"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN district TEXT"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN ward TEXT"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN village TEXT"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN latitude REAL"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN longitude REAL"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN soilType TEXT"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN waterSource TEXT"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN sensorConnected INTEGER DEFAULT 0"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN farmName TEXT"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN soilPh REAL"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN soilN REAL"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN soilP REAL"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN soilK REAL"); } catch (e) {}
    try { db.exec("ALTER TABLE crops ADD COLUMN soilOm REAL"); } catch (e) {}

    try { db.exec("ALTER TABLE diseases ADD COLUMN identifiedPlant TEXT"); } catch (e) {}
    try { db.exec("ALTER TABLE diseases ADD COLUMN cause TEXT"); } catch (e) {}
  };

  try {
    runSetup(dbInstance);
  } catch (error: any) {
    if (error && error.message && (error.message.includes("malformed") || error.message.includes("corrupt"))) {
      console.error("SQLite setup failed due to malformed database disk image. Force resetting...", error);
      try {
        dbInstance.close();
      } catch {}
      deleteCorruptedDbFiles();
      dbInstance = new Database(SQLITE_FILE);
      dbInstance.pragma("journal_mode = WAL");
      runSetup(dbInstance);
    } else {
      throw error;
    }
  }

  return dbInstance;
}

export const dbSqlite = initializeDb();

// Password Helpers using bcryptjs with legacy PBKDF2 compatibility
export function hashPassword(password: string, salt = bcrypt.genSaltSync(10)): { hash: string; salt: string } {
  const hash = bcrypt.hashSync(password, salt);
  return { hash, salt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  if (!password || !hash) return false;

  if (hash.startsWith("$2a$") || hash.startsWith("$2b$") || hash.startsWith("$2y$")) {
    try {
      return bcrypt.compareSync(password, hash);
    } catch {
      return false;
    }
  }
  // Fallback to PBKDF2 for old/migrated records
  try {
    const safeSalt = salt || "";
    const legacyHash = crypto.pbkdf2Sync(password, safeSalt, 1000, 64, "sha512").toString("hex");
    return legacyHash === hash;
  } catch {
    return false;
  }
}

// Check if SQLite is completely empty to perform initial migration from db.json or seed defaults
const userCountResult = dbSqlite.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };

if (userCountResult.count === 0) {
  console.log("SQLite database is empty. Performing initial migration and seeding...");
  let initialDb: DatabaseSchema;

  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, "utf8");
      initialDb = JSON.parse(data);
      console.log(`Loaded existing data from db.json for SQLite seeding (${initialDb.farmers?.length || 0} farmers, ${initialDb.crops?.length || 0} crops).`);
    } catch (error) {
      console.error("Failed to parse db.json, generating defaults instead:", error);
      initialDb = getDefaults();
    }
  } else {
    initialDb = getDefaults();
  }

  // Write default or migrated data directly to SQLite
  writeDb(initialDb);
}

// Force-synchronize default administrator accounts so they are ALWAYS correct and fully operational on startup
try {
  const adminCreds = hashPassword("admin");
  const wakulimaCreds = hashPassword("Wakulima@123");

  const insertOrReplaceUser = dbSqlite.prepare(`
    INSERT INTO users (id, username, passwordHash, salt, name, phone, role, email, region, adminId)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(username) DO UPDATE SET
      passwordHash = excluded.passwordHash,
      salt = excluded.salt,
      role = excluded.role,
      name = excluded.name,
      phone = excluded.phone,
      email = excluded.email,
      region = excluded.region
  `);

  insertOrReplaceUser.run(
    "1",
    "admin",
    adminCreds.hash,
    adminCreds.salt,
    "Rajabu Simfukwe",
    "0794172297",
    "Mhandisi Mkuu",
    "niyovisitoni@gmail.com",
    "Morogoro",
    null
  );

  insertOrReplaceUser.run(
    "2",
    "Wakulima@123",
    wakulimaCreds.hash,
    wakulimaCreds.salt,
    "RAJABU SIMFUKWE",
    "0794172297",
    "Mhandisi Mkuu",
    "rajabusimfukwe142@gmail.com",
    "Mbeya",
    null
  );

  console.log("Successfully synchronized essential admin and Wakulima@123 users.");

  // Seed advanced agriculture tables with comprehensive Tanzanian crops list
  const markets = ["Kariakoo (DSM)", "Tandale (DSM)", "Mwanjelwa (Mbeya)", "Soko Kuu Dodoma", "Soko la Arusha"];
  const cropsToPrice = [
    { name: "mahindi", basePrice: 850 },
    { name: "mpunga", basePrice: 1300 },
    { name: "maharage", basePrice: 2400 },
    { name: "vitunguu", basePrice: 1800 },
    { name: "nyanya", basePrice: 1500 },
    { name: "korosho", basePrice: 3200 },
    { name: "kahawa", basePrice: 4800 },
    { name: "chai", basePrice: 2000 },
    { name: "pamba", basePrice: 1400 },
    { name: "viazi", basePrice: 1200 },
    { name: "mihogo", basePrice: 800 },
    { name: "ndizi", basePrice: 1000 },
    { name: "alizeti", basePrice: 1700 },
    { name: "ufuta", basePrice: 2600 },
    { name: "karanga", basePrice: 2200 },
    { name: "mtama", basePrice: 950 },
    { name: "ngano", basePrice: 1500 }
  ];

  const checkPriceExists = dbSqlite.prepare(`
    SELECT COUNT(*) as count FROM market_prices WHERE cropName = ? AND marketName = ?
  `);
  const insertPrice = dbSqlite.prepare(`
    INSERT INTO market_prices (cropName, marketName, pricePerKg, updatedAt)
    VALUES (?, ?, ?, ?)
  `);

  const todayStr = new Date().toISOString().split('T')[0];
  console.log("Seeding or checking comprehensive Swahili market prices for Tanzanian crops...");
  for (const m of markets) {
    for (const c of cropsToPrice) {
      const exists = (checkPriceExists.get(c.name, m) as { count: number }).count > 0;
      if (!exists) {
        // Add minor variation to price based on market
        const randomVariation = Math.floor((Math.random() * 200) - 100);
        const price = Math.max(400, c.basePrice + randomVariation);
        insertPrice.run(c.name, m, price, todayStr);
      }
    }
  }

  const countGroups = (dbSqlite.prepare("SELECT COUNT(*) as count FROM farmer_groups").get() as { count: number }).count;
  if (countGroups === 0) {
    console.log("Seeding farmer groups...");
    const insertGroup = dbSqlite.prepare(`
      INSERT INTO farmer_groups (userId, groupName, description, village, memberCount)
      VALUES (?, ?, ?, ?, ?)
    `);
    const insertMember = dbSqlite.prepare(`
      INSERT INTO farmer_group_members (groupId, farmerId)
      VALUES (?, ?)
    `);

    insertGroup.run("1", "Umoja wa Wakulima Mhenda", "Kikundi cha umwagiliaji cha ushirika cha wakulima wa Mhenda", "Mhenda", 2);
    insertGroup.run("1", "Chama cha Mboga Mundemu", "Kikundi cha uzalishaji wa nyanya na vitunguu Dodoma", "Mundemu", 1);

    // Add members
    insertMember.run(1, 101); // Rajabu
    insertMember.run(1, 103); // Joseph (added to group 1)
    insertMember.run(2, 102); // Fatuma
  }

  const countAlerts = (dbSqlite.prepare("SELECT COUNT(*) as count FROM weather_alerts").get() as { count: number }).count;
  if (countAlerts === 0) {
    console.log("Seeding Swahili weather alerts...");
    const insertAlert = dbSqlite.prepare(`
      INSERT INTO weather_alerts (region, title, message, severity, date)
      VALUES (?, ?, ?, ?, ?)
    `);
    const todayStr = new Date().toISOString().split('T')[0];

    insertAlert.run(
      "Morogoro",
      "Tahadhari ya Mvua Kubwa 🌧️",
      "Mamlaka ya Hali ya Hewa (TMA) inatabiri mvua kubwa inayoweza kusababisha mafuriko Kilosa. Punguza umwagiliaji na safisha mifereji ili kuzuia dimbwi la maji kwenye mizizi.",
      "high",
      todayStr
    );
    insertAlert.run(
      "Dodoma",
      "Utabiri wa Kipindi cha Ukame Kali ☀️",
      "Kipindi kirefu cha jua kali kinatarajiwa na joto kufikia 34°C. Wakulima wa Mundemu wanashauriwa kumwagilia asubuhi sana au jioni na kuweka matandazo (mulching) kuhifadhi unyevu.",
      "medium",
      todayStr
    );
    insertAlert.run(
      "Mwanza",
      "Tahadhari ya Upepo Mkali 💨",
      "Upepo mkali wenye kasi ya zaidi ya 45 km/h unatarajiwa kuvuma kando ya Ziwa Victoria. Wakulima wa migomba na miti ya matunda wanashauriwa kuimarisha misingi au kuweka miti ya kusaidia ili kuzuia kuanguka.",
      "high",
      todayStr
    );
    insertAlert.run(
      "Shinyanga",
      "Tahadhari ya Joto Kali Kupita Kiasi 🔥",
      "Kiwango cha joto kinatarajiwa kupanda hadi 36°C juma hili huko Shinyanga. Hakikisha mazao yote madogo kwenye vitalu yanawekewa chujio la kivuli (net shade) na udongo unamwagiliwa mara mbili kwa siku kuzuia unyevu kuyeyuka haraka.",
      "high",
      todayStr
    );
  }

  const countNotifs = (dbSqlite.prepare("SELECT COUNT(*) as count FROM notifications").get() as { count: number }).count;
  if (countNotifs === 0) {
    console.log("Seeding system notifications...");
    const insertNotif = dbSqlite.prepare(`
      INSERT INTO notifications (userId, title, message, type, read, date)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const todayStr = new Date().toISOString().split('T')[0];

    insertNotif.run(
      "1",
      "Mfumuko wa Bei za Nyanya 📈",
      "Bei ya soko la Kariakoo kwa zao la nyanya imepanda kwa 20% juma hili kutokana na uhitaji mkubwa. Hii ni fursa nzuri kwa wakulima wenye mazao yaliyokomaa kuvuna.",
      "success",
      0,
      todayStr
    );
    insertNotif.run(
      "1",
      "Update Mpya ya Mfumo Pro v3.0 ✅",
      "Maboresho mapya yamefanyika! Sasa unaweza kutumia mfumo wa sauti '🔊 Sikiliza Ushauri', kuchanganua magonjwa kwa AI, na kupanga vikundi vya wakulima.",
      "info",
      0,
      todayStr
    );
  }
} catch (e) {
  console.error("Error setting up default admin accounts:", e);
}

function getDefaults(): DatabaseSchema {
  let users: DbUser[] = [];
  let farmers: DbFarmer[] = [];
  let crops: DbCrop[] = [];

  const USERS_FILE = path.join(DATA_DIR, "users.json");
  const FARMERS_FILE = path.join(DATA_DIR, "farmers.json");
  const CROPS_FILE = path.join(DATA_DIR, "crops.json");

  // Read users
  if (fs.existsSync(USERS_FILE)) {
    try {
      const rawUsers = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
      users = rawUsers.map((u: any) => {
        let passwordHash = u.passwordHash;
        let salt = u.salt;
        if (!passwordHash) {
          const creds = hashPassword(u.password || "admin");
          passwordHash = creds.hash;
          salt = creds.salt;
        }
        return {
          id: String(u.id),
          username: u.username,
          passwordHash,
          salt: salt || "",
          name: u.name,
          phone: u.phone,
          role: u.role,
          email: u.email,
          region: u.region,
          adminId: u.adminId ? String(u.adminId) : undefined
        };
      });
    } catch (e) {
      console.error("Error loading users.json seed:", e);
    }
  }

  // Read farmers
  if (fs.existsSync(FARMERS_FILE)) {
    try {
      const rawFarmers = JSON.parse(fs.readFileSync(FARMERS_FILE, "utf8"));
      farmers = rawFarmers.map((f: any) => ({
        id: Number(f.id),
        userId: String(f.userId),
        name: f.name,
        phone: f.phone,
        region: f.region,
        district: f.district,
        village: f.village,
        latitude: Number(f.latitude),
        longitude: Number(f.longitude),
        registeredDate: f.registeredDate
      }));
    } catch (e) {
      console.error("Error loading farmers.json seed:", e);
    }
  }

  // Read crops
  if (fs.existsSync(CROPS_FILE)) {
    try {
      const rawCrops = JSON.parse(fs.readFileSync(CROPS_FILE, "utf8"));
      crops = rawCrops.map((c: any) => ({
        id: Number(c.id),
        userId: String(c.userId),
        farmerId: Number(c.farmerId),
        cropName: c.cropName,
        variety: c.variety,
        plantingDate: c.plantingDate,
        daysAfterPlanting: Number(c.daysAfterPlanting),
        areaHa: Number(c.areaHa),
        irrigationMethod: c.irrigationMethod,
        growthStage: c.growthStage,
        moisture: Number(c.moisture)
      }));
    } catch (e) {
      console.error("Error loading crops.json seed:", e);
    }
  }

  // Fallback to hardcoded defaults if empty
  if (users.length === 0) {
    const adminCreds = hashPassword("admin");
    const wakulimaCreds = hashPassword("Wakulima@123");
    users = [
      {
        id: "1",
        username: "admin",
        passwordHash: adminCreds.hash,
        salt: adminCreds.salt,
        name: "Rajabu Simfukwe",
        phone: "0794172297",
        role: "Mhandisi Mkuu",
        email: "niyovisitoni@gmail.com",
        region: "Morogoro"
      },
      {
        id: "2",
        username: "Wakulima@123",
        passwordHash: wakulimaCreds.hash,
        salt: wakulimaCreds.salt,
        name: "RAJABU SIMFUKWE",
        phone: "0794172297",
        role: "Mhandisi Mkuu",
        email: "rajabusimfukwe142@gmail.com",
        region: "Mbeya"
      }
    ];
  }

  if (farmers.length === 0) {
    farmers = [
      { id: 101, userId: "1", name: 'Rajabu Simfukwe', phone: '0794172297', region: 'Morogoro', district: 'Kilosa', village: 'Mhenda', latitude: -6.827, longitude: 37.659, registeredDate: '2026-05-10T10:00:00Z' },
      { id: 102, userId: "1", name: 'Fatuma Juma', phone: '0655123456', region: 'Dodoma', district: 'Bahi', village: 'Mundemu', latitude: -6.163, longitude: 35.751, registeredDate: '2026-06-01T08:30:00Z' },
      { id: 103, userId: "2", name: 'Joseph Kahama', phone: '0712345678', region: 'Mbeya', district: 'Mbarali', village: 'Rujewa', latitude: -8.900, longitude: 33.450, registeredDate: '2026-06-15T14:15:00Z' }
    ];
  }

  if (crops.length === 0) {
    crops = [
      { id: 201, userId: "1", farmerId: 101, cropName: 'mahindi', variety: 'Seedco 513', plantingDate: '2026-05-12', daysAfterPlanting: 45, areaHa: 1.5, irrigationMethod: 'Drip', growthStage: '🌿 Ukuaji', moisture: 68 },
      { id: 202, userId: "1", farmerId: 102, cropName: 'nyanya', variety: 'Assila F1', plantingDate: '2026-06-02', daysAfterPlanting: 24, areaHa: 0.5, irrigationMethod: 'Sprinkler', growthStage: '🌿 Kuota', moisture: 35 },
      { id: 203, userId: "2", farmerId: 103, cropName: 'mpunga', variety: 'SARO 5', plantingDate: '2026-05-20', daysAfterPlanting: 37, areaHa: 2.0, irrigationMethod: 'Flood', growthStage: '🌿 Ukuaji', moisture: 72 }
    ];
  }

  return {
    users,
    farmers,
    crops,
    schedules: [],
    aiRecommendations: [],
    simulatedSms: []
  };
}

// Read database from SQLite
export function readDb(): DatabaseSchema {
  try {
    const users = dbSqlite.prepare("SELECT * FROM users").all() as DbUser[];
    const farmers = dbSqlite.prepare("SELECT * FROM farmers").all() as DbFarmer[];
    const rawCrops = dbSqlite.prepare("SELECT * FROM crops").all() as any[];
    const crops = rawCrops.map(c => ({
      ...c,
      sensorConnected: c.sensorConnected === 1
    })) as DbCrop[];
    const schedules = dbSqlite.prepare("SELECT * FROM schedules").all() as DbSchedule[];
    const aiRecommendations = dbSqlite.prepare("SELECT * FROM aiRecommendations").all() as DbAiRecommendation[];
    const simulatedSms = dbSqlite.prepare("SELECT * FROM simulatedSms").all() as DbSimulatedSms[];

    return {
      users,
      farmers,
      crops,
      schedules,
      aiRecommendations,
      simulatedSms
    };
  } catch (error) {
    console.error("Error reading from SQLite database:", error);
    return { users: [], farmers: [], crops: [], schedules: [], aiRecommendations: [], simulatedSms: [] };
  }
}

// Write database atomically using SQLite Transaction
export function writeDb(data: DatabaseSchema): void {
  const transaction = dbSqlite.transaction(() => {
    // Clear old records
    dbSqlite.prepare("DELETE FROM users").run();
    dbSqlite.prepare("DELETE FROM farmers").run();
    dbSqlite.prepare("DELETE FROM crops").run();
    dbSqlite.prepare("DELETE FROM schedules").run();
    dbSqlite.prepare("DELETE FROM aiRecommendations").run();
    dbSqlite.prepare("DELETE FROM simulatedSms").run();

    // Re-insert users
    const insertUser = dbSqlite.prepare(`
      INSERT INTO users (id, username, passwordHash, salt, name, phone, role, email, region, adminId)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const u of data.users) {
      insertUser.run(u.id, u.username, u.passwordHash, u.salt, u.name, u.phone, u.role, u.email, u.region, u.adminId || null);
    }

    // Re-insert farmers
    const insertFarmer = dbSqlite.prepare(`
      INSERT INTO farmers (id, userId, name, phone, region, district, village, latitude, longitude, registeredDate)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const f of data.farmers) {
      insertFarmer.run(f.id, f.userId, f.name, f.phone, f.region, f.district, f.village, f.latitude, f.longitude, f.registeredDate);
    }

    // Re-insert crops
    const insertCrop = dbSqlite.prepare(`
      INSERT INTO crops (id, userId, farmerId, cropName, variety, plantingDate, daysAfterPlanting, areaHa, irrigationMethod, growthStage, moisture, moistureThreshold, region, district, ward, village, latitude, longitude, soilType, waterSource, sensorConnected, farmName, soilPh, soilN, soilP, soilK, soilOm)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const c of data.crops) {
      insertCrop.run(
        c.id,
        c.userId,
        c.farmerId,
        c.cropName,
        c.variety,
        c.plantingDate,
        c.daysAfterPlanting,
        c.areaHa,
        c.irrigationMethod,
        c.growthStage,
        c.moisture,
        c.moistureThreshold || 40,
        c.region || null,
        c.district || null,
        c.ward || null,
        c.village || null,
        c.latitude || null,
        c.longitude || null,
        c.soilType || null,
        c.waterSource || null,
        c.sensorConnected ? 1 : 0,
        c.farmName || null,
        c.soilPh !== undefined && c.soilPh !== null ? Number(c.soilPh) : null,
        c.soilN !== undefined && c.soilN !== null ? Number(c.soilN) : null,
        c.soilP !== undefined && c.soilP !== null ? Number(c.soilP) : null,
        c.soilK !== undefined && c.soilK !== null ? Number(c.soilK) : null,
        c.soilOm !== undefined && c.soilOm !== null ? Number(c.soilOm) : null
      );
    }

    // Re-insert schedules
    const insertSchedule = dbSqlite.prepare(`
      INSERT INTO schedules (id, userId, cropId, date, daysAfterPlanting, kc, eto, etc, netIrrigation, grossIrrigation, rainAdjustment, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const s of data.schedules) {
      insertSchedule.run(s.id, s.userId, s.cropId, s.date, s.daysAfterPlanting, s.kc, s.eto, s.etc, s.netIrrigation, s.grossIrrigation, s.rainAdjustment, s.status);
    }

    // Re-insert aiRecommendations
    const insertRec = dbSqlite.prepare(`
      INSERT INTO aiRecommendations (id, cropId, date, advice, forecastRain, moisture)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const r of data.aiRecommendations) {
      insertRec.run(r.id, r.cropId, r.date, r.advice, r.forecastRain, r.moisture);
    }

    // Re-insert simulated SMS
    const insertSms = dbSqlite.prepare(`
      INSERT INTO simulatedSms (id, phone, message, timestamp, reason)
      VALUES (?, ?, ?, ?, ?)
    `);
    if (data.simulatedSms) {
      for (const sms of data.simulatedSms) {
        insertSms.run(sms.id, sms.phone, sms.message, sms.timestamp, sms.reason);
      }
    }
  });

  transaction();
}

