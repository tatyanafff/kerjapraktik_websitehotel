import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const DB_FILE_PATH = "d:/tatyana2/HotelSriwidjaja/shared-db.json";

const DEFAULT_DB = {
  hsw_accounts: [],
  hsw_profiles: [],
  hsw_bookings: [],
  hsw_messages: [],
  hsw_session: null,
};

function ensureDbFile() {
  const dir = path.dirname(DB_FILE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE_PATH)) {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
  }
}

export async function GET() {
  try {
    ensureDbFile();
    const data = fs.readFileSync(DB_FILE_PATH, "utf-8");
    return NextResponse.json(JSON.parse(data));
  } catch (error) {
    console.error("Failed to read DB:", error);
    return NextResponse.json(DEFAULT_DB, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newData = await request.json();
    ensureDbFile();
    const currentData = JSON.parse(fs.readFileSync(DB_FILE_PATH, "utf-8"));
    const updatedData = { ...currentData, ...newData };
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(updatedData, null, 2), "utf-8");
    return NextResponse.json({ success: true, updatedData });
  } catch (error) {
    console.error("Failed to write DB:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
