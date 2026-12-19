import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { MongoClient, type Db } from 'mongodb';
import type { CelebrationPayload, ContactPayload } from './validation.ts';

export interface StoredEnquiryResult {
  referenceId: string;
  storageEngine: 'mongodb' | 'sqlite';
  createdAt: string;
}

let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let mongoChecked = false;
let sqliteDb: DatabaseSync | null = null;

function getSqliteDb(): DatabaseSync {
  if (sqliteDb) return sqliteDb;

  const dataDir = path.resolve(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, 'cafe9_enquiries.sqlite');
  sqliteDb = new DatabaseSync(dbPath);
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS contact_enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      message TEXT NOT NULL,
      ip_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS celebration_enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      celebration_type TEXT NOT NULL,
      preferred_date TEXT NOT NULL,
      guests INTEGER NOT NULL,
      requirements TEXT NOT NULL,
      ip_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  return sqliteDb;
}

async function getMongoDb(): Promise<Db | null> {
  if (mongoDb) return mongoDb;
  if (mongoChecked && !mongoDb) return null;

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    mongoChecked = true;
    return null;
  }

  try {
    mongoClient = new MongoClient(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    await mongoClient.connect();
    const dbName = process.env.MONGODB_DB_NAME?.trim() || 'cafe9_umarkhed';
    mongoDb = mongoClient.db(dbName);
    mongoChecked = true;
    return mongoDb;
  } catch (err) {
    console.warn(
      '[Cafe #9 DB] MongoDB connection unavailable, using embedded SQLite database:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    mongoChecked = true;
    return null;
  }
}

function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(ip || 'unknown').digest('hex').slice(0, 16);
}

function generateReferenceId(prefix: 'CNT' | 'CEL'): string {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `C9-${prefix}-${token}`;
}

export async function saveContactEnquiry(
  payload: ContactPayload,
  ip: string
): Promise<StoredEnquiryResult> {
  const referenceId = generateReferenceId('CNT');
  const createdAt = new Date().toISOString();
  const ipHash = hashIp(ip);

  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection('contact_enquiries').insertOne({
      referenceId,
      name: String(payload.name),
      email: String(payload.email),
      phone: String(payload.phone),
      message: String(payload.message),
      ipHash,
      createdAt,
    });
    return { referenceId, storageEngine: 'mongodb', createdAt };
  }

  const db = getSqliteDb();
  const stmt = db.prepare(`
    INSERT INTO contact_enquiries (reference_id, name, email, phone, message, ip_hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    referenceId,
    payload.name,
    payload.email,
    payload.phone,
    payload.message,
    ipHash,
    createdAt
  );

  return { referenceId, storageEngine: 'sqlite', createdAt };
}

export async function saveCelebrationEnquiry(
  payload: CelebrationPayload,
  ip: string
): Promise<StoredEnquiryResult> {
  const referenceId = generateReferenceId('CEL');
  const createdAt = new Date().toISOString();
  const ipHash = hashIp(ip);

  const mongo = await getMongoDb();
  if (mongo) {
    await mongo.collection('celebration_enquiries').insertOne({
      referenceId,
      name: String(payload.name),
      phone: String(payload.phone),
      email: String(payload.email),
      celebrationType: String(payload.celebrationType),
      preferredDate: String(payload.preferredDate),
      guests: Number(payload.guests),
      requirements: String(payload.requirements),
      ipHash,
      createdAt,
    });
    return { referenceId, storageEngine: 'mongodb', createdAt };
  }

  const db = getSqliteDb();
  const stmt = db.prepare(`
    INSERT INTO celebration_enquiries (
      reference_id, name, phone, email, celebration_type, preferred_date, guests, requirements, ip_hash, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(
    referenceId,
    payload.name,
    payload.phone,
    payload.email,
    payload.celebrationType,
    payload.preferredDate,
    payload.guests,
    payload.requirements,
    ipHash,
    createdAt
  );

  return { referenceId, storageEngine: 'sqlite', createdAt };
}

export async function getStorageStatus(): Promise<'mongodb' | 'sqlite'> {
  const mongo = await getMongoDb();
  if (mongo) return 'mongodb';
  getSqliteDb();
  return 'sqlite';
}
