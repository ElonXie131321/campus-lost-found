from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import json
import csv
import io
import threading
import time
import os
import base64
import hmac
import sqlite3
from datetime import datetime, timezone, date
import uuid
from contextlib import contextmanager

ROOT = Path(__file__).resolve().parent
DB = ROOT / "campus.db"
STATIC = ROOT / "static"
CATEGORIES = dict(json.loads((STATIC / "categories.json").read_text(encoding="utf-8")))
HOSTED = os.environ.get("HOSTED_MODE") == "1"
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "")

@contextmanager
def database():
    connection = sqlite3.connect(DB)
    try:
        with connection:
            yield connection
    finally:
        connection.close()

SAMPLES = [
    ("黑色隨身耳機", "Black wireless earbuds", "耳機", "Headphones", "圖書館 2 樓", "Library, 2F", "2026-12-19", "earbuds"),
    ("深藍色水壺", "Navy water bottle", "生活用品", "Accessories", "體育館", "Sports center", "2026-12-18", "bottle"),
    ("灰色帆布提袋", "Gray canvas tote", "包袋", "Bags", "管理大樓", "Management building", "2026-12-17", "tote"),
    ("銀色鑰匙組", "Silver keys", "鑰匙", "Keys", "學生活動中心", "Student center", "2026-12-16", "keys"),
    ("綠色筆記本", "Green notebook", "文具", "Stationery", "教學大樓", "Teaching building", "2026-12-15", "book"),
    ("米白色雨傘", "Ivory umbrella", "雨傘", "Umbrellas", "校門口", "Campus gate", "2026-12-14", "umbrella"),
]

EXTRA_SAMPLES = [
    ("灰色連帽外套", "Gray hoodie", "衣物", "Clothing", "教學大樓", "Teaching building", "2026-12-20", "hoodie"),
    ("藍色棒球帽", "Blue baseball cap", "帽子", "Headwear", "體育館", "Sports center", "2026-12-19", "cap"),
    ("棕色短夾", "Brown wallet", "皮夾", "Wallets", "學生餐廳", "Campus cafeteria", "2026-12-18", "wallet"),
    ("白色行動電源", "White power bank", "行動電源", "Power banks", "圖書館", "Library", "2026-12-17", "powerbank"),
    ("透明手機殼的手機", "Phone with clear case", "手機", "Phones", "學生活動中心", "Student center", "2026-12-16", "phone"),
    ("黑色髮圈", "Black hair tie", "髮飾", "Hair accessories", "體育館", "Sports center", "2026-12-15", "hairtie"),
    ("星形鑰匙圈", "Star keychain", "鑰匙圈", "Keychains", "管理大樓", "Management building", "2026-12-14", "keychain"),
]

def initialize():
    with database() as connection:
        connection.execute("""CREATE TABLE IF NOT EXISTS retention_settings (
            id INTEGER PRIMARY KEY CHECK(id=1), enabled INTEGER NOT NULL DEFAULT 0,
            days INTEGER NOT NULL DEFAULT 90)""")
        connection.execute("INSERT OR IGNORE INTO retention_settings (id,enabled,days) VALUES (1,0,90)")
        connection.execute("""CREATE TABLE IF NOT EXISTS cleanup_totals (
            status TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0)""")
        connection.execute("""CREATE TABLE IF NOT EXISTS items (
            id INTEGER PRIMARY KEY, name_zh TEXT, name_en TEXT,
            category_zh TEXT, category_en TEXT, location_zh TEXT,
            location_en TEXT, found_at TEXT, illustration TEXT)""")
        connection.execute("""CREATE TABLE IF NOT EXISTS claims (
            id INTEGER PRIMARY KEY, claim_number TEXT UNIQUE NOT NULL,
            item_id INTEGER NOT NULL, applicant_name TEXT NOT NULL,
            contact TEXT NOT NULL, reason TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Pending', created_at TEXT NOT NULL)""")
        connection.execute("""CREATE TABLE IF NOT EXISTS claim_history (
            id INTEGER PRIMARY KEY, claim_id INTEGER NOT NULL,
            old_status TEXT NOT NULL, new_status TEXT NOT NULL,
            changed_at TEXT NOT NULL)""")
        connection.execute("""CREATE TABLE IF NOT EXISTS found_reports (
            id INTEGER PRIMARY KEY, report_number TEXT UNIQUE NOT NULL,
            name_zh TEXT NOT NULL, name_en TEXT NOT NULL, category_zh TEXT NOT NULL,
            location_zh TEXT NOT NULL, location_en TEXT NOT NULL, found_at TEXT NOT NULL,
            contact TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Pending', created_at TEXT NOT NULL,
            item_id INTEGER)""")
        columns = {row[1] for row in connection.execute("PRAGMA table_info(claims)")}
        if "archived" not in columns:
            connection.execute("ALTER TABLE claims ADD COLUMN archived INTEGER NOT NULL DEFAULT 0")
        for column in ("lost_when", "lost_where", "distinctive"):
            if column not in columns:
                connection.execute(f"ALTER TABLE claims ADD COLUMN {column} TEXT NOT NULL DEFAULT ''")
        if "needs_in_person" not in columns:
            connection.execute("ALTER TABLE claims ADD COLUMN needs_in_person INTEGER NOT NULL DEFAULT 0")
        if not connection.execute("SELECT COUNT(*) FROM items").fetchone()[0]:
            connection.executemany("""INSERT INTO items
                (name_zh,name_en,category_zh,category_en,location_zh,location_en,found_at,illustration)
                VALUES (?,?,?,?,?,?,?,?)""", SAMPLES)
        item_columns = {row[1] for row in connection.execute("PRAGMA table_info(items)")}
        if "sensitive" not in item_columns:
            connection.execute("ALTER TABLE items ADD COLUMN sensitive INTEGER NOT NULL DEFAULT 0")
        if "active" not in item_columns:
            connection.execute("ALTER TABLE items ADD COLUMN active INTEGER NOT NULL DEFAULT 1")
        if "deleted" not in item_columns:
            connection.execute("ALTER TABLE items ADD COLUMN deleted INTEGER NOT NULL DEFAULT 0")
        connection.execute("CREATE TABLE IF NOT EXISTS demo_migrations (name TEXT PRIMARY KEY)")
        if not connection.execute("SELECT 1 FROM demo_migrations WHERE name='archive_finished_claims'").fetchone():
            connection.execute("UPDATE claims SET archived=1 WHERE status IN ('Completed','Rejected')")
            connection.execute("INSERT INTO demo_migrations (name) VALUES ('archive_finished_claims')")
        if connection.execute("SELECT 1 FROM demo_migrations WHERE name='expanded_samples'").fetchone():
            return
        # Update only the original demo rows whose names and old categories still match.
        for zh, en, old_category, category in [
            ("黑色隨身耳機", "Black wireless earbuds", "電子產品", "耳機"),
            ("銀色鑰匙組", "Silver keys", "生活用品", "鑰匙"),
            ("米白色雨傘", "Ivory umbrella", "生活用品", "雨傘"),
        ]:
            connection.execute("""UPDATE items SET category_zh=?, category_en=?
                WHERE name_zh=? AND name_en=? AND category_zh=?""",
                (category, CATEGORIES[category], zh, en, old_category))
        for sample in EXTRA_SAMPLES:
            if not connection.execute("SELECT id FROM items WHERE name_zh=? AND name_en=?", sample[:2]).fetchone():
                connection.execute("""INSERT INTO items
                    (name_zh,name_en,category_zh,category_en,location_zh,location_en,found_at,illustration)
                    VALUES (?,?,?,?,?,?,?,?)""", sample)
        connection.execute("INSERT INTO demo_migrations (name) VALUES ('expanded_samples')")

def cleanup_candidates(connection, days):
    connection.row_factory = sqlite3.Row
    return [dict(row) for row in connection.execute("""SELECT c.id, c.claim_number, c.status,
        COALESCE((SELECT MAX(h.changed_at) FROM claim_history h WHERE h.claim_id=c.id), c.created_at) AS finished_at
        FROM claims c WHERE c.archived=1 AND c.status IN ('Completed','Rejected')
        AND julianday(COALESCE((SELECT MAX(h.changed_at) FROM claim_history h WHERE h.claim_id=c.id), c.created_at))
            <= julianday('now', ?) ORDER BY finished_at""", (f"-{days} days",))]

def delete_finished_claim(connection, claim_id):
    row = connection.execute("""SELECT status FROM claims WHERE id=? AND archived=1
        AND status IN ('Completed','Rejected')""", (claim_id,)).fetchone()
    if not row:
        return False
    status = row[0]
    connection.execute("DELETE FROM claim_history WHERE claim_id=?", (claim_id,))
    connection.execute("DELETE FROM claims WHERE id=?", (claim_id,))
    connection.execute("""INSERT INTO cleanup_totals (status,count) VALUES (?,1)
        ON CONFLICT(status) DO UPDATE SET count=count+1""", (status,))
    return True

def run_retention():
    with database() as connection:
        connection.execute("BEGIN IMMEDIATE")
        enabled, days = connection.execute("SELECT enabled,days FROM retention_settings WHERE id=1").fetchone()
        if not enabled:
            return
        candidates = cleanup_candidates(connection, days)
        for row in candidates:
            delete_finished_claim(connection, row["id"])

def retention_worker():
    while True:
        try:
            run_retention()
        except sqlite3.Error as error:
            print("Retention cleanup:", error, flush=True)
        time.sleep(3600)

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(STATIC), **kwargs)

    def send_json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def staff_access_allowed(self):
        path = urlparse(self.path).path
        staff_pages = {"/staff.html", "/items.html", "/reports.html", "/records.html", "/retention.html"}
        if not HOSTED or not (path in staff_pages or path.startswith("/api/demo/")):
            return True
        expected = "Basic " + base64.b64encode(("staff:" + ADMIN_PASSWORD).encode()).decode()
        if ADMIN_PASSWORD and hmac.compare_digest(self.headers.get("Authorization", ""), expected):
            return True
        self.send_response(401)
        self.send_header("WWW-Authenticate", 'Basic realm="Campus staff", charset="UTF-8"')
        self.send_header("Content-Length", "0")
        self.end_headers()
        return False

    def do_POST(self):
        if not self.staff_access_allowed():
            return
        path = urlparse(self.path).path
        if path in ("/api/demo/retention/settings", "/api/demo/retention/delete"):
            self.retention_action(path)
            return
        if path in ("/api/found-reports", "/api/demo/report-review"):
            self.handle_report(path)
            return
        if path == "/api/demo/items":
            self.save_item()
            return
        if path == "/api/demo/items/delete":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= 1024:
                    raise ValueError
                item_id = int(json.loads(self.rfile.read(length))["id"])
            except (ValueError, TypeError, KeyError, UnicodeDecodeError):
                self.send_json({"error": "Invalid listing."}, 400)
                return
            with database() as connection:
                cursor = connection.execute("""UPDATE items SET deleted=1, active=0
                    WHERE id=? AND deleted=0 AND sensitive=0""", (item_id,))
                if not cursor.rowcount:
                    self.send_json({"error": "Listing not found."}, 404)
                    return
            self.send_json({"ok": True})
            return
        if path in ("/api/claims/track", "/api/demo/review", "/api/demo/archive", "/api/demo/reopen"):
            self.handle_workflow(path)
            return
        if path != "/api/claims":
            self.send_json({"error": "Not found"}, 404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 16384:
                raise ValueError
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError
            item_id = int(data.get("item_id", 0))
            name = str(data.get("name", "")).strip()
            contact = str(data.get("contact", "")).strip()
            reason = str(data.get("reason", "")).strip()
            lost_when = str(data.get("lost_when", "")).strip()
            lost_where = str(data.get("lost_where", "")).strip()
            distinctive = str(data.get("distinctive", "")).strip()
            needs_in_person = not bool(distinctive)
            if (not all((name, contact, lost_when, lost_where))
                or len(name) > 100 or len(contact) > 200 or len(reason) > 2000
                or len(lost_when) > 100 or len(lost_where) > 200 or len(distinctive) > 1000):
                raise ValueError
        except (ValueError, TypeError, UnicodeDecodeError):
            self.send_json({"error": "Please complete all required fields."}, 400)
            return
        with database() as connection:
            item = connection.execute("SELECT sensitive, active FROM items WHERE id = ?", (item_id,)).fetchone()
            if not item:
                self.send_json({"error": "Item not found."}, 404)
                return
            if item[0]:
                self.send_json({"error": "Please contact the campus service desk."}, 400)
                return
            if not item[1]:
                self.send_json({"error": "This listing is no longer active."}, 400)
                return
            number = "CF-" + uuid.uuid4().hex[:12].upper()
            connection.execute(
                """INSERT INTO claims (claim_number, item_id, applicant_name, contact, reason,
                   status, created_at, lost_when, lost_where, distinctive, needs_in_person)
                   VALUES (?,?,?,?,?,'Pending',?,?,?,?,?)""",
                (number, item_id, name, contact, reason, datetime.now(timezone.utc).isoformat(),
                 lost_when, lost_where, distinctive, int(needs_in_person)))
        self.send_json({"claim_number": number, "status": "Pending"}, 201)

    def retention_action(self, path):
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 2048:
                raise ValueError
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError
            if path.endswith("/settings"):
                enabled, days = data.get("enabled"), data.get("days")
                if not isinstance(enabled, bool) or type(days) is not int or not 1 <= days <= 3650:
                    raise ValueError
            else:
                claim_id = int(data.get("id", 0))
        except (ValueError, TypeError, UnicodeDecodeError):
            self.send_json({"error": "Invalid retention request."}, 400)
            return
        with database() as connection:
            connection.execute("BEGIN IMMEDIATE")
            if path.endswith("/settings"):
                connection.execute("UPDATE retention_settings SET enabled=?, days=? WHERE id=1", (int(enabled), days))
            elif not delete_finished_claim(connection, claim_id):
                self.send_json({"error": "Only archived finished claims can be deleted."}, 400)
                return
        self.send_json({"ok": True})

    def handle_report(self, path):
        categories = CATEGORIES
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 8192:
                raise ValueError
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError
            if path == "/api/found-reports":
                fields = {key: str(data.get(key, "")).strip() for key in
                          ("name", "category_zh", "location", "found_at", "contact")}
                fields["name_zh"] = fields["name_en"] = fields["name"]
                fields["location_zh"] = fields["location_en"] = fields["location"]
                if not all(fields.values()) or any(len(v) > 200 for v in fields.values()):
                    raise ValueError
                if fields["category_zh"] not in categories or data.get("sensitive") is not False:
                    raise ValueError
                date.fromisoformat(fields["found_at"])
            else:
                report_id = int(data.get("id", 0))
                decision = data.get("decision")
                if decision not in ("Approved", "Rejected", "Pending"):
                    raise ValueError
        except (ValueError, TypeError, UnicodeDecodeError):
            self.send_json({"error": "Please complete the required fields. Bring sensitive items to the service desk."}, 400)
            return
        if path == "/api/found-reports":
            number = "FR-" + uuid.uuid4().hex[:12].upper()
            with database() as connection:
                connection.execute("""INSERT INTO found_reports
                    (report_number,name_zh,name_en,category_zh,location_zh,location_en,found_at,contact,created_at)
                    VALUES (?,?,?,?,?,?,?,?,?)""",
                    (number, fields["name_zh"], fields["name_en"], fields["category_zh"], fields["location_zh"],
                     fields["location_en"], fields["found_at"], fields["contact"], datetime.now(timezone.utc).isoformat()))
            self.send_json({"report_number": number}, 201)
            return
        with database() as connection:
            connection.row_factory = sqlite3.Row
            connection.execute("BEGIN IMMEDIATE")
            report = connection.execute("SELECT * FROM found_reports WHERE id=?", (report_id,)).fetchone()
            if decision == "Pending" and report and report["status"] in ("Approved", "Rejected"):
                if report["item_id"] and connection.execute(
                        "SELECT 1 FROM claims WHERE item_id=? LIMIT 1", (report["item_id"],)).fetchone():
                    self.send_json({"error": "This listing already has claims."}, 400)
                    return
                if report["item_id"]:
                    connection.execute("UPDATE items SET active=0 WHERE id=?", (report["item_id"],))
                connection.execute("UPDATE found_reports SET status='Pending' WHERE id=?", (report_id,))
                self.send_json({"status": "Pending"})
                return
            if not report or report["status"] != "Pending" or decision == "Pending":
                self.send_json({"error": "Report is no longer pending."}, 400)
                return
            item_id = report["item_id"]
            if decision == "Approved":
                if item_id:
                    cursor = connection.execute("UPDATE items SET active=1 WHERE id=? AND deleted=0", (item_id,))
                    if not cursor.rowcount:
                        self.send_json({"error": "The linked listing was deleted."}, 400)
                        return
                else:
                    cursor = connection.execute("""INSERT INTO items
                    (name_zh,name_en,category_zh,category_en,location_zh,location_en,found_at,illustration)
                    VALUES (?,?,?,?,?,?,?,'generic')""",
                    (report["name_zh"], report["name_en"], report["category_zh"], categories[report["category_zh"]],
                     report["location_zh"], report["location_en"], report["found_at"]))
                    item_id = cursor.lastrowid
            connection.execute("UPDATE found_reports SET status=?, item_id=? WHERE id=?", (decision, item_id, report_id))
        self.send_json({"status": decision})

    def save_item(self):
        categories = CATEGORIES
        illustrations = {"earbuds", "bottle", "tote", "keys", "book", "umbrella", "generic",
                         "hoodie", "cap", "wallet", "powerbank", "phone", "hairtie", "keychain"}
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 8192:
                raise ValueError
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError
            item_id = int(data["id"]) if data.get("id") else None
            fields = {key: str(data.get(key, "")).strip() for key in
                      ("name_zh", "name_en", "location_zh", "location_en", "category_zh", "found_at", "illustration")}
            if not all(fields.values()) or any(len(value) > 150 for value in fields.values()):
                raise ValueError
            if fields["category_zh"] not in categories or fields["illustration"] not in illustrations:
                raise ValueError
            date.fromisoformat(fields["found_at"])
            active = data.get("active", True)
            if not isinstance(active, bool):
                raise ValueError
        except (ValueError, TypeError, KeyError, UnicodeDecodeError):
            self.send_json({"error": "Please complete the listing fields."}, 400)
            return
        values = (fields["name_zh"], fields["name_en"], fields["category_zh"],
                  categories[fields["category_zh"]], fields["location_zh"], fields["location_en"],
                  fields["found_at"], fields["illustration"], int(active))
        with database() as connection:
            if item_id:
                cursor = connection.execute("""UPDATE items SET name_zh=?, name_en=?, category_zh=?,
                    category_en=?, location_zh=?, location_en=?, found_at=?, illustration=?, active=?
                    WHERE id=? AND sensitive=0 AND deleted=0""", (*values, item_id))
                if not cursor.rowcount:
                    self.send_json({"error": "Listing not found."}, 404)
                    return
            else:
                cursor = connection.execute("""INSERT INTO items
                    (name_zh,name_en,category_zh,category_en,location_zh,location_en,found_at,illustration,active)
                    VALUES (?,?,?,?,?,?,?,?,?)""", values)
                item_id = cursor.lastrowid
        self.send_json({"id": item_id}, 200)

    def handle_workflow(self, path):
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 4096:
                raise ValueError
            data = json.loads(self.rfile.read(length))
            if not isinstance(data, dict):
                raise ValueError
            number = str(data.get("claim_number", "")).strip().upper()
        except (ValueError, TypeError, UnicodeDecodeError):
            self.send_json({"error": "Invalid request."}, 400)
            return
        with database() as connection:
            connection.row_factory = sqlite3.Row
            row = connection.execute("SELECT * FROM claims WHERE claim_number = ?", (number,)).fetchone()
            if path == "/api/claims/track":
                contact = str(data.get("contact", "")).strip()
                if not row or not contact or row["contact"].casefold() != contact.casefold():
                    self.send_json({"error": "Claim not found."}, 404)
                    return
                self.send_json({"claim_number": row["claim_number"], "status": row["status"]})
                return
            if not row:
                self.send_json({"error": "Claim not found."}, 404)
                return
            if path == "/api/demo/reopen":
                if row["status"] not in ("Approved", "Rejected"):
                    self.send_json({"error": "Only approved or rejected claims can be reopened."}, 400)
                    return
                connection.execute("UPDATE claims SET status='Pending', archived=0 WHERE id=?", (row["id"],))
                connection.execute("""INSERT INTO claim_history (claim_id,old_status,new_status,changed_at)
                    VALUES (?,?,'Pending',?)""", (row["id"], row["status"], datetime.now(timezone.utc).isoformat()))
                self.send_json({"status": "Pending"})
                return
            if path == "/api/demo/archive":
                archived = data.get("archived")
                if not isinstance(archived, bool):
                    self.send_json({"error": "Invalid archive value."}, 400)
                    return
                if not archived:
                    self.send_json({"error": "Use reopen for review on approved or rejected claims."}, 400)
                    return
                if archived and row["status"] not in ("Completed", "Rejected"):
                    self.send_json({"error": "Only finished claims can be archived."}, 400)
                    return
                connection.execute("UPDATE claims SET archived = ? WHERE id = ?", (int(archived), row["id"]))
                self.send_json({"archived": archived})
                return
            if row["archived"]:
                self.send_json({"error": "Restore the claim before reviewing it."}, 400)
                return
            next_status = data.get("status")
            transitions = {"Pending": ["Approved", "Rejected"], "Approved": ["Completed"]}
            if next_status not in transitions.get(row["status"], []):
                self.send_json({"error": "Invalid status change."}, 400)
                return
            archived = int(next_status in ("Completed", "Rejected"))
            connection.execute("UPDATE claims SET status = ?, archived = ? WHERE id = ?",
                               (next_status, archived, row["id"]))
            if next_status == "Completed":
                connection.execute("UPDATE items SET active=0 WHERE id=?", (row["item_id"],))
            connection.execute("INSERT INTO claim_history (claim_id, old_status, new_status, changed_at) VALUES (?,?,?,?)",
                               (row["id"], row["status"], next_status, datetime.now(timezone.utc).isoformat()))
        self.send_json({"status": next_status})

    def do_GET(self):
        if not self.staff_access_allowed():
            return
        url = urlparse(self.path)
        if url.path == "/api/demo/retention":
            with database() as connection:
                enabled, days = connection.execute("SELECT enabled,days FROM retention_settings WHERE id=1").fetchone()
                candidates = cleanup_candidates(connection, days)
                archived = [dict(row) for row in connection.execute("""SELECT id, claim_number, status,
                    COALESCE((SELECT MAX(h.changed_at) FROM claim_history h WHERE h.claim_id=c.id), c.created_at) AS finished_at
                    FROM claims c WHERE archived=1 AND status IN ('Completed','Rejected') ORDER BY finished_at""")]
                totals = [dict(row) for row in connection.execute("SELECT status,count FROM cleanup_totals")]
            self.send_json({"enabled": bool(enabled), "days": days, "candidates": candidates,
                            "archived": archived, "totals": totals})
            return
        if url.path in ("/api/demo/records.csv", "/api/demo/records.json"):
            output = io.StringIO(newline="")
            writer = csv.writer(output)
            writer.writerow(["record_type", "record_id", "item_id", "category", "status", "date"])
            with database() as connection:
                for item_id, category, active, deleted, found_at in connection.execute(
                    "SELECT id, category_zh, active, deleted, found_at FROM items WHERE sensitive=0 ORDER BY id"):
                    status = "Deleted" if deleted else "Published" if active else "Unpublished"
                    writer.writerow(["item", item_id, item_id, category, status, found_at])
                for claim_id, item_id, status, created_at, archived in connection.execute(
                    "SELECT id, item_id, status, created_at, archived FROM claims ORDER BY id"):
                    writer.writerow(["claim", claim_id, item_id, "", status + (" (Archived)" if archived else ""), created_at])
                for report_id, item_id, status, created_at in connection.execute(
                    "SELECT id, item_id, status, created_at FROM found_reports ORDER BY id"):
                    writer.writerow(["found_report", report_id, item_id or "", "", status, created_at])
            if url.path.endswith(".json"):
                self.send_json(list(csv.DictReader(io.StringIO(output.getvalue()))))
                return
            body = output.getvalue().encode("utf-8-sig")
            self.send_response(200)
            self.send_header("Content-Type", "text/csv; charset=utf-8")
            self.send_header("Content-Disposition", 'attachment; filename="campus-records.csv"')
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if url.path == "/api/demo/records":
            with database() as connection:
                connection.row_factory = sqlite3.Row
                queries = {
                    "items": """SELECT id,name_zh,name_en,category_zh,category_en,
                        location_zh,location_en,found_at,active,deleted FROM items WHERE sensitive=0 ORDER BY id DESC""",
                    "claims": """SELECT c.claim_number,i.name_zh,i.name_en,c.status,c.created_at,c.archived
                        FROM claims c JOIN items i ON i.id=c.item_id ORDER BY c.id DESC""",
                    "reports": """SELECT report_number,name_zh,name_en,category_zh,location_zh,
                        location_en,found_at,status,item_id,created_at FROM found_reports ORDER BY id DESC""",
                    "history": """SELECT c.claim_number,h.old_status,h.new_status,h.changed_at
                        FROM claim_history h JOIN claims c ON c.id=h.claim_id ORDER BY h.id DESC"""
                }
                records = {key: [dict(row) for row in connection.execute(sql)] for key, sql in queries.items()}
            self.send_json(records)
            return
        if url.path == "/api/demo/found-reports":
            with database() as connection:
                connection.row_factory = sqlite3.Row
                reports = [dict(row) for row in connection.execute("SELECT * FROM found_reports ORDER BY id DESC")]
            self.send_json(reports)
            return
        if url.path == "/api/demo/items":
            with database() as connection:
                connection.row_factory = sqlite3.Row
                items = [dict(row) for row in connection.execute(
                    "SELECT * FROM items WHERE sensitive=0 AND deleted=0 ORDER BY found_at DESC, id DESC")]
            self.send_json(items)
            return
        if url.path == "/api/demo/claims":
            with database() as connection:
                connection.row_factory = sqlite3.Row
                rows = connection.execute("""SELECT c.claim_number, c.applicant_name, c.reason,
                    c.lost_when, c.lost_where, c.distinctive, c.needs_in_person,
                    c.status, c.created_at, c.archived, i.name_zh, i.name_en
                    FROM claims c JOIN items i ON c.item_id = i.id ORDER BY c.id DESC""")
                claims = [dict(row) for row in rows]
            self.send_json(claims)
            return
        if url.path == "/api/items":
            params = parse_qs(url.query)
            query = params.get("q", [""])[0].strip().lower()
            category = params.get("category", [""])[0]
            with database() as connection:
                connection.row_factory = sqlite3.Row
                items = [dict(row) for row in connection.execute("SELECT * FROM items WHERE sensitive = 0 AND active=1 AND deleted=0 ORDER BY found_at DESC")]
            items = [item for item in items if
                     (not category or item["category_zh"] == category) and
                     (not query or query in " ".join(str(v) for v in item.values()).lower())]
            body = json.dumps(items, ensure_ascii=False).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            super().do_GET()

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Run the campus lost-and-found website locally")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--host", default="127.0.0.1")
    args = parser.parse_args()
    if HOSTED and len(ADMIN_PASSWORD) < 16:
        parser.error("Hosted mode requires ADMIN_PASSWORD with at least 16 characters.")
    initialize()
    threading.Thread(target=retention_worker, daemon=True).start()
    with ThreadingHTTPServer((args.host, args.port), Handler) as server:
        print(f"Campus Lost & Found running at http://127.0.0.1:{server.server_port}", flush=True)
        server.serve_forever()
