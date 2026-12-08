import json, pathlib
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from legends import LEGENDS

app = FastAPI(title="Legends of Kyrgyzstan")
STATS = pathlib.Path(__file__).parent / "stats.json"

def load():
    return json.loads(STATS.read_text()) if STATS.exists() else {}

@app.get("/api/legends")
def list_legends():
    return LEGENDS

@app.get("/api/legends/{lid}")
def get_legend(lid: str):
    for l in LEGENDS:
        if l["id"] == lid:
            return l
    raise HTTPException(404, "legend not found")

@app.post("/api/complete/{lid}")
def complete(lid: str):
    s = load(); s[lid] = s.get(lid, 0) + 1
    STATS.write_text(json.dumps(s))
    return s

@app.get("/api/stats")
def stats():
    return load()

app.mount("/", StaticFiles(directory="../frontend", html=True), name="front")
