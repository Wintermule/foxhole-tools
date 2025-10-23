# Foxhole Building Sprite Extraction Pipeline

Complete process for extracting 3D building models from Foxhole game files and rendering them as high-quality orthographic sprites.

## Overview

- **Source**: Foxhole game files (Unreal Engine 4.24)
- **Output**: 1115 buildings rendered at multiple resolutions (4K, 2K, 1K, 512px, 256px)
- **Total Size**: ~926MB across all resolutions
- **Renderer**: Blender 4.3.2 with EEVEE_NEXT
- **Texture Accuracy**: ~100% (using game's material JSON mappings)

## Prerequisites

### Software

1. **FModel** (UE4.24 configuration)
   - Download: https://fmodel.app/
   - Engine: UE4_24 (NOT LATEST)

2. **Blender 4.3.2 Portable**
   - Download: https://www.blender.org/download/
   - Install PSK/PSKX import addon

3. **Python 3.x** with PIL/Pillow
   ```bash
   pip install pillow
   ```

### File Locations

```
C:\Tools\
├── Blender\
│   ├── blender.exe
│   └── render_foxhole_sprites.py
├── FModel\
├── foxhole_models\
│   └── War\
│       └── Content\
│           ├── Meshes\Structures\     # 520 .psk/.pskx files
│           ├── Textures\               # Organized by subfolder
│           └── Materials\              # JSON mapping files
└── batch_render_bunkers.bat
```

## Step 1: Extract Game Assets with FModel

1. Launch FModel, select Foxhole game directory
2. Configure: Settings → UE Version → **UE4_24**
3. Navigate to `War/Content/Meshes/Structures/`
4. Right-click folder → Export Folder → Save/Properties
5. Export to: `C:\Tools\foxhole_models\`

**Result**: 520 building mesh files (.psk/.pskx)

### Extract Textures

1. Navigate to `War/Content/Textures/`
2. Export subfolders:
   - `Structures/`
   - `Props/`
   - `Environment/`
   - `Vehicles/` (some materials reference these)

**Result**: ~2000+ texture PNG files organized by category

### Extract Material Mappings

1. Navigate to `War/Content/Materials/`
2. Export all subfolders (Environment, Props, etc.)

**Result**: 1192 JSON files with exact material→texture mappings

## Step 2: Render Script Setup

### `C:\Tools\Blender\render_foxhole_sprites.py`

Key features:
- **Fixed orthographic scale (2000 units)**: Preserves relative building sizes
- **EEVEE_NEXT renderer**: 4K maximum (8K causes buffer overflow)
- **JSON material mappings**: 100% texture accuracy
- **Professional lighting**: Sun + 2 area lights
- **Single Blender session**: Process all 520 models without restarting

**Critical Settings**:
```python
FIXED_ORTHO_SCALE = 2000.0  # Maintains game-accurate proportions
TEXTURE_INDEX = {}           # All texture files indexed
MATERIAL_MAPPINGS = {}       # Game's JSON material→texture mappings
```

**Lighting Configuration**:
```python
# Sun: Top-down main illumination
sun.data.energy = 5.0
sun.rotation_euler = (0, 0, 0)

# Area lights: Soft fill from diagonals
area1.data.energy = 1000
area1.data.size = 5000
area1.location = (2000, 2000, 3000)
```

**Render Settings**:
```python
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.render.resolution_x = 4096
scene.render.resolution_y = 4096
scene.render.film_transparent = True
```

### Why These Settings?

1. **Fixed Ortho Scale**: Ensures a small pillbox appears small and large refinery appears large
2. **EEVEE_NEXT**: Real-time renderer with texture support (8K exceeds buffer limits)
3. **JSON Mappings**: Game's own material definitions = perfect texture matching
4. **Single Session**: Eliminates 500-1000s startup overhead (20-30% faster)

## Step 3: Batch Rendering

### `C:\Tools\batch_render_bunkers.bat`

```batch
@echo off
set BLENDER=C:\Tools\Blender\blender.exe
set SCRIPT=C:\Tools\Blender\render_foxhole_sprites.py
set STRUCTURES_DIR=C:\Tools\foxhole_models\War\Content\Meshes\Structures
set OUTPUT_DIR=C:\Users\try2f\source\repos\foxhole-tools\public\assets\buildings_rendered

"%BLENDER%" --background --python "%SCRIPT%" -- "%STRUCTURES_DIR%" "%OUTPUT_DIR%"
```

**Execution**:
```bash
cd C:\Tools
batch_render_bunkers.bat
```

**Output**: 1115 PNG files at 4096x4096 (9.5GB total)

**Rendering Time**: ~6-8 hours for 1115 buildings with professional lighting

## Step 4: Multi-Resolution Downscaling

### `C:\Tools\downscale_renders.py`

Generates 4 additional resolutions from 4K masters:

```python
RESOLUTIONS = {
    "2048": 2048,
    "1024": 1024,
    "512": 512,
    "256": 256
}

# High-quality LANCZOS resampling
img_resized = img.resize(
    (target_size, target_size),
    Image.Resampling.LANCZOS
)
```

**Execution**:
```bash
cd C:\Tools
python downscale_renders.py > downscale_log.txt 2>&1 &
```

**Output Structure**:
```
public/assets/buildings/
├── buildings_rendered/   # 4K masters (9.5GB)
├── 2048/                # 665.4MB
├── 1024/                # 191.5MB
├── 512/                 # 54.3MB
├── 256/                 # 15.6MB
└── metadata.json        # 299KB
```

**Processing Time**: ~2-3 hours for 1115 × 4 = 4460 images

## Step 5: Metadata Generation

### `C:\Tools\generate_metadata_v2.py`

Classifies buildings into categories and types:

**Building Types**:
- **foundation**: Base structures (FacilityRefinery2, FortT1, etc.)
- **upgrade**: Modular components (bases, roofs, floors, tier upgrades)
- **standalone**: Complete buildings (pillboxes, bunkers, walls)
- **component**: Facility props (catwalks, ramps, pipelines)
- **interior**: Fort interior modules (furniture, equipment)
- **damage_state**: Damaged/destroyed variants (skipped in UI)
- **construction**: Build shells/husks

**Categories**:
- production (27): Facilities and upgrades
- defenses (83): Bunkers, forts, pillboxes
- logistics (18): Hospitals, factories, depots
- walls (21): Defensive walls and gates
- infrastructure (31): Bridges, roads
- facility_props (73): Catwalks, pipelines
- fort_interior (59): Furniture, equipment
- utility (297): Damage states, construction shells

**Modular Building System**:

Foxhole buildings are composite:
```
FacilityRefinery2.png              → Foundation (layer 0)
FacilityRefinery2Base.png          → Default base upgrade (layer 1)
FacilityRefinery2Engineering.png   → Tier upgrade (layer 1, replaces base)
```

Fort bunkers:
```
FortGarrisonStation.png            → Foundation (layer 0)
FortGarrisonStationGroundFloor.png → Floor (layer 1)
FortGarrisonStationRoof.png        → Roof (layer 2)
FortIModBeds01.png                 → Interior furniture
```

**Execution**:
```bash
cd C:\Tools
python generate_metadata_v2.py
```

**Output**: `metadata.json` (299KB) with complete building classification

## Final Output

### Directory Structure
```
foxhole-tools/public/assets/buildings/
├── buildings_rendered/   # 1115 files @ 4096x4096 (9.5GB)
├── 2048/                # 1115 files (665.4MB)
├── 1024/                # 1115 files (191.5MB)
├── 512/                 # 1115 files (54.3MB)
├── 256/                 # 1115 files (15.6MB)
└── metadata.json        # Building classifications (299KB)
```

### File Naming Convention

All sprites use original game file names:
- `ATPillbox.png` - AT Pillbox
- `FacilityRefinery2.png` - Refinery foundation
- `FacilityRefinery2Base.png` - Refinery base upgrade
- `FortT1Base01.png` - Tier 1 fort base

### Usage in Application

```javascript
// Load building sprite
const resolution = "1024"; // or 2048, 512, 256
const building = "ATPillbox";
const sprite = `/assets/buildings/${resolution}/${building}.png`;

// Load metadata
const metadata = await fetch('/assets/buildings/metadata.json');
const data = await metadata.json();

// Check building type
if (data[building].type === 'foundation') {
  // Show upgrade options
  const upgrades = Object.values(data).filter(
    b => b.type === 'upgrade' && b.upgradeOf === building
  );
}
```

## Performance Notes

1. **8K Resolution Issue**: EEVEE_NEXT buffer overflow → blank renders
2. **Solution**: 4K masters with downscaling produces identical quality
3. **Single Session Optimization**: 20-30% faster than individual renders
4. **Texture Matching**: JSON mappings = 100% accuracy (vs 60% with fuzzy matching)

## Troubleshooting

### Blank Renders
- **Cause**: Resolution exceeds EEVEE buffer limits
- **Fix**: Use 4096x4096 maximum

### Wrong Textures
- **Cause**: Material names don't match texture filenames
- **Fix**: Parse game's Material JSON files for exact mappings

### Missing Textures
- **Cause**: Textures in unexpected folders
- **Fix**: Export all Textures subfolders (Props, Environment, Vehicles)

### Slow Performance
- **Cause**: Multiple Blender launches
- **Fix**: Process all models in single session

## Credits

- **Game**: Foxhole by Siege Camp
- **Extraction**: FModel by @iAmAsval
- **Rendering**: Blender Foundation
- **Models**: © Siege Camp (extracted for educational/fan project use)

## License

Game assets remain property of Siege Camp. This extraction process is for non-commercial fan projects only.
