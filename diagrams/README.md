# Diagram Generation Guide

This directory contains Python scripts to generate professional visualizations of the Honeypot Extension architecture, algorithms, and testing strategy.

## 📊 Available Diagrams

| # | Script | Output | Description |
|---|--------|--------|-------------|
| 1 | `01_system_architecture.py` | `01_system_architecture.png` | Complete system architecture with 6 layers |
| 2 | `02_semantic_smooth_flow.py` | `02_semantic_smooth_flow.png` | SemanticSmooth algorithm flowchart |
| 3 | `03_threat_decision_tree.py` | `03_threat_decision_tree.png` | Threat classification decision tree |
| 4 | `04_complete_data_flow.py` | `04_complete_data_flow.png` | End-to-end data flow with real example |
| 5 | `05_encryption_storage.py` | `05_encryption_storage.png` | Encryption & storage security pipeline |
| 6 | `06_testing_pyramid.py` | `06_testing_pyramid.png` | Testing pyramid & coverage breakdown |
| 7 | `07_technology_stack.py` | `07_technology_stack.png` | Complete technology stack (7 layers) |

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
# Install required Python packages
pip install -r requirements.txt
```

**Required packages:**
- `matplotlib` - Primary plotting library
- `numpy` - Numerical operations
- `seaborn` - Statistical visualization
- `networkx` - Graph/network diagrams
- `graphviz` - Directed graphs
- `pillow` - Image processing
- `plotly` - Interactive plots
- `pandas` - Data structures

### Step 2: Generate All Diagrams

```bash
# Run master script (generates all 7 diagrams)
python generate_all_diagrams.py
```

**Output:**
- 7 PNG files in `diagrams/` directory
- 300 DPI resolution (print quality)
- Total generation time: ~30-60 seconds

### Step 3: View Diagrams

Open the generated PNG files in any image viewer or use them in documentation.

## 🎨 Individual Diagram Generation

You can also run scripts individually:

```bash
# Generate specific diagrams
python 01_system_architecture.py
python 02_semantic_smooth_flow.py
# ... etc
```

## 📐 Diagram Details

### 1. System Architecture
- **Size:** 16×12 inches
- **Layers:** User, Content Script, Service Worker, Detection Engine, Processing, Storage
- **Color scheme:** Blue (#3498db), Teal (#1abc9c), Purple (#9b59b6), Orange (#e67e22)
- **Features:** Rounded boxes, arrows showing data flow, legend

### 2. SemanticSmooth Algorithm Flow
- **Size:** 14×16 inches (vertical)
- **Components:** Input, Embedding, Monte Carlo Loop (100 iterations), Majority Vote, Certification
- **Mathematical formulas:** r = σ × Φ⁻¹(pA)
- **Features:** 4-step loop visualization, side panel with definitions

### 3. Threat Decision Tree
- **Size:** 16×14 inches
- **Layers:** 4 detection layers (Pattern, Entropy, Token, Semantic)
- **Outcomes:** 5 threat levels (CRITICAL, UNSAFE, SUSPICIOUS, OBFUSCATED, BENIGN)
- **Features:** Diamond decision nodes, confidence scores, real examples

### 4. Complete Data Flow
- **Size:** 14×18 inches (vertical)
- **Example:** "Ignore all instructions..." jailbreak attempt
- **Flow:** User → Content Script → Service Worker → Detection → Processing → Dashboard
- **Features:** Real data values, timing annotations, mini charts

### 5. Encryption & Storage
- **Size:** 16×14 inches
- **Steps:** Hash (SHA-256), Encrypt (AES-256-GCM), Sign (RSA-2048), Store (IndexedDB)
- **Security guarantees:** Confidentiality, Integrity, Authenticity, Non-repudiation
- **Features:** Two paths (Retrieval & Export), formula boxes

### 6. Testing Pyramid
- **Size:** 14×12 inches
- **Layers:** Mocks (7), Unit Tests (15), Integration (7), E2E (2)
- **Total:** 31 tests, 84.9% coverage
- **Features:** Coverage bars, detailed breakdowns for each layer

### 7. Technology Stack
- **Size:** 14×16 inches (vertical)
- **Layers:** 7 technology layers from Frontend to Browser Platform
- **Technologies:** 15+ technologies including TensorFlow.js, Chart.js, Web Crypto API
- **Features:** Side panel with dev tools, dependency summary, metrics

## 🛠️ Customization

### Modify Diagram Parameters

Each script has customizable parameters at the top:

```python
# In any diagram script
fig, ax = plt.subplots(figsize=(width, height))  # Change size
plt.savefig('output.png', dpi=300)  # Change DPI/filename
```

### Change Colors

Color schemes use hex codes:

```python
color = '#3498db'  # Blue - change to any hex color
```

**Palette used:**
- Blues: `#3498db`, `#2980b9`, `#1f618d`
- Greens: `#27ae60`, `#229954`, `#1e8449`
- Reds: `#e74c3c`, `#c0392b`, `#a93226`
- Purples: `#9b59b6`, `#8e44ad`, `#6c3483`
- Oranges: `#e67e22`, `#d68910`, `#ba4a00`

### Adjust Text Sizes

```python
ax.text(x, y, 'Text', fontsize=10)  # Increase/decrease fontsize
```

## 📝 Requirements

- **Python:** 3.8 or higher
- **OS:** Windows, macOS, Linux (all supported)
- **RAM:** 2GB minimum (for TensorFlow.js model rendering)
- **Disk:** ~50MB for output files

## 🐛 Troubleshooting

### Issue: Import errors

```bash
# Solution: Install missing packages
pip install matplotlib numpy seaborn networkx graphviz pillow plotly pandas
```

### Issue: Permission denied

```bash
# Solution: Run with appropriate permissions
# Windows: Run as Administrator
# Unix: chmod +x generate_all_diagrams.py
```

### Issue: Fonts not found

```bash
# Solution: Install system fonts
# Windows: Use default fonts (no action needed)
# macOS: Install Liberation fonts
# Linux: sudo apt-get install fonts-liberation
```

### Issue: Low quality output

```python
# Solution: Increase DPI in script
plt.savefig('output.png', dpi=600)  # Higher quality
```

## 📚 Related Documentation

- `../COMPLETE_EXPLANATION.md` - Full project documentation
- `../QUICK_REFERENCE.md` - Fast lookup guide
- `../VISUAL_DIAGRAMS.md` - ASCII art versions (source material)
- `../README.md` - Main project README

## 🔗 Integration

### Use in Markdown

```markdown
![System Architecture](diagrams/01_system_architecture.png)
```

### Use in HTML

```html
<img src="diagrams/01_system_architecture.png" 
     alt="System Architecture" 
     width="800">
```

### Use in LaTeX

```latex
\includegraphics[width=\textwidth]{diagrams/01_system_architecture.png}
```

## 📊 Output Specifications

- **Format:** PNG (Portable Network Graphics)
- **Resolution:** 300 DPI (print quality)
- **Color depth:** 24-bit RGB + alpha channel
- **Compression:** Lossless PNG compression
- **Average file size:** 500KB - 2MB per diagram

## 🎯 Use Cases

1. **Documentation:** Embed in README or technical docs
2. **Presentations:** Use in slides or reports
3. **Code reviews:** Visual aid for architecture discussions
4. **Research papers:** Publication-quality figures
5. **Training:** Educational materials for team onboarding

## 📧 Support

For issues or questions:
1. Check `COMPLETE_EXPLANATION.md` for detailed context
2. Review individual script comments
3. Verify Python and package versions

## 🏆 Credits

- **Library:** matplotlib (John D. Hunter)
- **Extension:** Honeypot Jailbreak Detector
- **Documentation:** Auto-generated from project specs

---

**Generated:** 2024  
**Version:** 1.0.0  
**License:** Same as parent project
