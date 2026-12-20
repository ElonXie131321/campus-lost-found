# 校園失物招領管理系統

第 11 組網站。包含公開失物清單、搜尋、分類、中英文切換、物品詳情及認領申請。

## Run locally

Install Python 3, then open PowerShell in this folder and run:

```powershell
python app.py
```

Open http://127.0.0.1:8000 in your browser. Press Ctrl+C in the terminal to stop.
The first run creates `campus.db` with six fictional sample items.

## Structure

- `app.py` serves the website and reads item records from SQLite.
- `static/index.html` contains the page structure.
- `static/style.css` contains responsive styling.
- `static/main.js` handles browsing, filtering and language switching.

This first version uses the Python standard library so it runs without installing packages. The midterm proposed FastAPI and Bootstrap 5. Those are not yet used in this version.

## Remaining work

1. Staff login for any future shared deployment.
2. Integration testing, deployment and final presentation.

The homepage now includes claim tracking and a local staff review demo.
The staff demo has no login. Use fictional data and keep this version local.
Review actions record status changes in `claim_history`.

Claim submission currently stores demo entries in the local SQLite database.
Use fictional information while testing.

Ordinary claims now ask for approximate loss time, location, a distinctive
detail and the reason for claiming. Staff can review these answers.
The sample sensitive-document listing directs users to the campus service
desk for in-person collection. Online claims are unavailable for that item.
Document uploads are not supported.

Records includes a cleanup page for permanently deleting archived completed
or rejected claims. Automatic cleanup is off by default. When enabled, the
running server checks hourly for archived claims older than the configured
period, measured from their last status change. Claim history is removed with
the claim; only aggregate deletion counts remain. Active claims are excluded.

Students can submit found-item reports from the homepage. Staff can review
them under Found reports in the local workspace. Approval creates a public
listing; rejection leaves the directory unchanged. Staff should confirm
physical receipt before approving. Reporter contact details are not included
in public listings. Sensitive documents should go directly to the service desk.

The staff workspace links to bilingual item management. Listings can be
created, edited, unpublished and republished. Unpublishing preserves existing
claims. The workspace remains a local demo without staff login.

Use fictional data for demonstrations. Record each member's actual contributions as development proceeds.
