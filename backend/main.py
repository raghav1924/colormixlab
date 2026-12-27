from typing import List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="ColorMixLab Preset API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MixPreset(BaseModel):
    id: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)
    colorA: str = Field(..., pattern="^#[0-9A-Fa-f]{6}$")
    colorB: str = Field(..., pattern="^#[0-9A-Fa-f]{6}$")
    mixPct: int = Field(..., ge=0, le=100)
    space: str = Field(..., pattern="^(oklch|srgb|hsl)$")
    hoverDeltaL: float = Field(..., ge=-0.5, le=0.5)


MIXES: List[MixPreset] = [
    MixPreset(
        id="prism-violet-rose",
        name="Violet → Rose (Chromatic)",
        colorA="#7C3AED",
        colorB="#F43F5E",
        mixPct=55,
        space="oklch",
        hoverDeltaL=-0.08,
    ),
    MixPreset(
        id="cyan-amber-glow",
        name="Electric Cyan → Amber",
        colorA="#06B6D4",
        colorB="#F59E0B",
        mixPct=50,
        space="oklch",
        hoverDeltaL=-0.07,
    ),
]


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "colormixlab-api", "mixes": len(MIXES)}


@app.get("/api/mixes", response_model=List[MixPreset])
def list_mixes():
    return MIXES


@app.post("/api/mixes", response_model=MixPreset, status_code=201)
def create_mix(preset: MixPreset):
    MIXES.insert(0, preset)
    return preset


@app.delete("/api/mixes/{mix_id}")
def delete_mix(mix_id: str):
    for idx, item in enumerate(MIXES):
        if item.id == mix_id:
            MIXES.pop(idx)
            return {"deleted": mix_id}
    raise HTTPException(status_code=404, detail="Mix preset not found")
