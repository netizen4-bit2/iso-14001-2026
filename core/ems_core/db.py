"""SQLite katmanı. Varsayılan: EMS_DB ortam değişkeni; yoksa ':memory:' (SSD yazımı yok).

Kalıcılık için EMS_DB=data/ems.db verin.
"""
from __future__ import annotations

import os
import sqlite3

from .iso2026 import CLAUSES

SCHEMA = """
CREATE TABLE IF NOT EXISTS clause_status(
  clause TEXT PRIMARY KEY, status TEXT NOT NULL CHECK(status IN('implemented','partial','missing')),
  note TEXT DEFAULT '', updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS aspect_risk(
  id INTEGER PRIMARY KEY, aspect TEXT NOT NULL, process TEXT DEFAULT '', lifecycle_stage TEXT DEFAULT '',
  method TEXT NOT NULL, score REAL NOT NULL, level TEXT NOT NULL, significant INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS waste_register(
  id INTEGER PRIMARY KEY, code TEXT NOT NULL, description TEXT, hazardous INTEGER,
  quantity_kg REAL NOT NULL, period TEXT NOT NULL, route TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS emission_record(
  id INTEGER PRIMARY KEY, period TEXT NOT NULL, activity TEXT NOT NULL, quantity REAL NOT NULL,
  scope INTEGER NOT NULL, kg_co2e REAL NOT NULL);
CREATE TABLE IF NOT EXISTS capa(
  id INTEGER PRIMARY KEY, clause TEXT DEFAULT '', finding TEXT NOT NULL, action TEXT DEFAULT '',
  owner TEXT DEFAULT '', due TEXT DEFAULT '', status TEXT DEFAULT 'open', evidence_path TEXT DEFAULT '');
CREATE TABLE IF NOT EXISTS change_log(
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, description TEXT DEFAULT '', ems_impact TEXT DEFAULT '',
  approved_by TEXT DEFAULT '', date TEXT DEFAULT CURRENT_TIMESTAMP);
"""


def connect(path: str | None = None) -> sqlite3.Connection:
    path = path or os.environ.get("EMS_DB", ":memory:")
    if path != ":memory:":
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    con = sqlite3.connect(path, check_same_thread=False)
    con.row_factory = sqlite3.Row
    con.executescript(SCHEMA)
    for c in CLAUSES:
        con.execute("INSERT OR IGNORE INTO clause_status(clause,status) VALUES(?, 'missing')",
                    (c["clause"],))
    con.commit()
    return con


def clause_statuses(con) -> dict[str, str]:
    return {r["clause"]: r["status"] for r in con.execute("SELECT clause,status FROM clause_status")}
