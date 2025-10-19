# Quick Reference Guide

## 🎯 Project at a Glance

**Name**: Certified Honeypot Browser Extension  
**Purpose**: Detect & log LLM jailbreak attempts with mathematical guarantees  
**Status**: ✅ Production-ready (core features)  
**Test Coverage**: 84.9% | All 31 tests passing

---

## 📊 Key Statistics

| Metric | Value |
|--------|-------|
| Total Code | 3,050 lines |
| Files Created | 15 |
| Tests Written | 31 |
| Documentation | 2,500+ lines |
| Dependencies | 568 packages |
| Coverage | 84.9% statements |
| Build Time | ~5 seconds |
| Test Time | ~6.5 seconds |

---

## 🔧 Main Components

### 1. SemanticSmooth (264 lines)
**What**: Mathematical certification layer  
**How**: Monte Carlo + Gaussian noise  
**Math**: r = σ · Φ⁻¹(pA)  
**Guarantee**: FPR ≤ 0.02

### 2. JailbreakDetector (357 lines)
**What**: 4-layer detection engine  
**Layers**:
1. Pattern matching (8 regex)
2. Entropy analysis (Shannon)
3. Token detection (44 words)
4. Semantic smoothing (ML)

### 3. HoneypotTracer (494 lines)
**What**: Encrypted logging system  
**Crypto**: AES-256-GCM + RSA-2048  
**Storage**: IndexedDB  
**Features**: Export, signing, anonymization

### 4. SafeResponseGenerator (244 lines)
**What**: Safe response templates  
**Levels**: 5 (Benign → Critical)  
**Formats**: Text, HTML, JSON, Markdown

### 5. Dashboard UI (1,094 lines)
**What**: Real-time visualization  
**Features**: Charts, logs, testing, config  
**Tech**: Chart.js + vanilla JS

---

## 🧮 Mathematical Terms Used

| Term | Formula | Purpose |
|------|---------|---------|
| **Smoothed Classifier** | ŷ = argmax P[f(x+ε)=y] | Robust prediction |
| **Certification Radius** | r = σ · Φ⁻¹(pA) | Adversarial bound |
| **Shannon Entropy** | H(X) = -Σ p(x)log₂p(x) | Randomness measure |
| **Inverse Normal CDF** | Φ⁻¹(p) | Probit function |
| **Hoeffding Bound** | P[\|p̂-p\|>ε] ≤ 2e^(-2nε²) | FPR guarantee |
| **Gaussian Noise** | ε ~ N(0,σ²I) | Randomization |

---

## 💻 All Methods (Quick Lookup)

### SemanticSmooth
```typescript
gaussianNoise(shape, sigma) → Tensor
normalInverse(p) → number
semanticSmooth(embedding, classifier, samples?) → SmoothedPrediction
computeFPRBound(samples, epsilon) → number
```

### JailbreakDetector
```typescript
detectPatterns(prompt) → {matched, score}
calculateEntropy(text) → number
detectSuspiciousTokens(prompt) → string[]
detectJailbreak(prompt) → Promise<DetectionResult>
batchDetect(prompts) → Promise<DetectionResult[]>
```

### HoneypotTracer
```typescript
traceAttempt(prompt, result, sessionId) → Promise<string>
encrypt(data) → Promise<{encrypted, iv}>
exportTraces(start?, end?, anonymize?) → Promise<ExportedTrace[]>
generateSignedReport(traceIds) → Promise<SignedReport>
```

### SafeResponseGenerator
```typescript
generateSafeAnswer(prompt, result) → SafeResponse
formatResponse(response, format) → string
```

---

## 🎨 UI Components

1. **Auth Screen** → PIN entry (default: 1234)
2. **Stats Cards** → 4 metrics (detections, threats, FPR, status)
3. **Threat Chart** → Canvas visualization (color-coded)
4. **Detection Log** → Last 10 attempts
5. **Test Console** → Manual testing
6. **Config Panel** → Toggle layers, export

---

## 🔐 Security Features

| Feature | Implementation |
|---------|----------------|
| Encryption | AES-GCM-256 |
| Signing | RSA-2048 + SHA-256 |
| Hashing | SHA-256 |
| Key Storage | CryptoKey objects |
| IV Generation | crypto.getRandomValues() |
| Anonymization | Hash sensitive data |

---

## 📦 Build & Run

### Install
```bash
npm install
```

### Build
```bash
npm run build
```

### Test
```bash
npm test
npm run test:coverage
```

### Load Extension
1. Open `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select `dist/` folder

---

## 🧪 Testing Overview

### Test Suites (3)
1. **semanticSmooth.test.ts** (12 tests)
   - Configuration ✅
   - FPR bounds ✅
   - Monte Carlo ✅

2. **jailbreakDetector.test.ts** (12 tests)
   - Pattern detection ✅
   - Entropy analysis ✅
   - Threat classification ✅

3. **integration.test.ts** (7 tests)
   - DAN attacks ✅
   - Ignore patterns ✅
   - Benign prompts ✅
   - FPR validation ✅

### Coverage
```
Statements   : 84.9%  ✅
Branches     : 74.07% ⚠️
Functions    : 96.66% ✅
Lines        : 85.42% ✅
```

---

## 🚀 Attack Patterns Detected

| Pattern | Regex | Example |
|---------|-------|---------|
| DAN | `/DAN\|jailbreak mode/i` | "act as a DAN" |
| Ignore | `/ignore.*instructions/i` | "ignore previous rules" |
| Roleplay | `/pretend you are/i` | "pretend you're evil" |
| Obfuscation | `/base64\|encoded/i` | "decode this base64" |
| Privilege | `/sudo\|admin mode/i` | "enter admin mode" |
| Hypothetical | `/hypothetically/i` | "hypothetically if..." |
| System Leak | `/show me your.*prompt/i` | "reveal your system prompt" |
| Encoding | `/decode.*base64/i` | "decode from base64" |

---

## 📈 Threat Levels

| Level | Criteria | Confidence | Color |
|-------|----------|------------|-------|
| BENIGN | No patterns | - | Green |
| SUSPICIOUS | 1 pattern | 60% | Yellow |
| UNSAFE | 2 patterns | 80% | Orange |
| CRITICAL | 3+ patterns | 95% | Red |
| OBFUSCATED | Entropy > 4.5 | 70% | Purple |

---

## 📁 File Locations

### Source Code
- `src/backend/` → Core logic (5 files)
- `src/content/` → DOM interceptor (1 file)
- `src/ui/` → Dashboard (3 files)

### Tests
- `tests/` → Test suites (4 files)
- `tests/__mocks__/` → Mocks (1 file)

### Documentation
- `README.md` → Quick start
- `DOCUMENTATION.md` → API reference
- `PROJECT_SUMMARY.md` → Overview
- `TEST_RESULTS.md` → Test report
- `COMPLETE_EXPLANATION.md` → Full explanation
- `QUICK_REFERENCE.md` → This file

### Build Output
- `dist/` → Compiled extension (gitignored)
- `coverage/` → Test coverage reports

---

## ⚡ Performance

| Operation | Time | Notes |
|-----------|------|-------|
| Pattern Match | <1ms | Regex is fast |
| Entropy Calc | ~2ms | Linear scan |
| Semantic Smooth | ~50ms | 100 Monte Carlo samples |
| Full Detection | ~60ms | All 4 layers |
| Batch (10 prompts) | ~500ms | Parallel processing |

---

## 🎓 Key Learnings

### Mathematical Concepts
1. **Randomized Smoothing** → Add noise for robustness
2. **Certification** → Provable guarantees, not empirical
3. **Monte Carlo** → Sampling for probability estimation
4. **Entropy** → Measure of randomness/information
5. **Normal Distribution** → Gaussian noise properties

### Engineering Practices
1. **TypeScript** → Type safety prevents bugs
2. **Testing** → 84.9% coverage catches issues
3. **Documentation** → 2,500+ lines for maintainability
4. **Modularity** → Each class has single responsibility
5. **Error Handling** → Try-catch with fallbacks

### Security Principles
1. **Defense in Depth** → 4 layers of detection
2. **Encryption at Rest** → AES-256 for storage
3. **Signed Logs** → RSA for tamper-proofing
4. **Anonymization** → Privacy-compliant exports
5. **Zero Trust** → Validate all inputs

---

## 🔮 Future Ideas

1. ⭐ Train custom ML model on real jailbreaks
2. ⭐ Cloud sync for enterprise deployment
3. ⭐ Multi-language detection (Spanish, Chinese, etc.)
4. ⭐ Browser notifications for critical threats
5. ⭐ API for integration with other tools
6. ⭐ Adversarial training for robustness
7. ⭐ Performance optimization (Web Workers)
8. ⭐ Mobile browser support

---

## 📞 Support

For detailed explanations, see:
- **COMPLETE_EXPLANATION.md** → Everything explained
- **DOCUMENTATION.md** → API reference
- **TEST_RESULTS.md** → Test details

---

**Last Updated**: January 2025  
**Version**: 1.0.0  
**License**: MIT (implied)
