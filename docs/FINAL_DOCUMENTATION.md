# CFG-FST Framework for Bidirectional Transliteration Between Filipino and Modern Baybayin

---

**Polytechnic University of the Philippines**
**College of Computer and Information Sciences**
**Department of Computer Science**

*Final Project Documentation*

Presented to the Department of Computer Science
Polytechnic University of the Philippines
Sta. Mesa, Manila

In Partial Fulfillment of the Requirements for the Course
**COSC 302: Automata and Language Theory**

| | |
|---|---|
| **Submitted by** | Cañas, Isaiah Josh H. · Celestial, Rikki Vhel M. · Orongan, Leandro Ulysis T. · Tunguia, Trinnah Audrey A. |
| **Program** | BSCS 3-5 |
| **Submitted to** | Ria A. Sagum |
| **Date** | December 2026 |

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Related Literature](#2-related-literature)
3. [Scope and Limitations](#3-scope-and-limitations)
4. [System Architecture (Automaton)](#4-system-architecture-automaton)
5. [Pseudocode](#5-pseudocode)
6. [Methodology — Code Implementation Documentation](#6-methodology--code-implementation-documentation)
7. [Image Documentation: Where the Finite Automata Run](#7-image-documentation-where-the-finite-automata-run)
8. [Testing and Results](#8-testing-and-results)
9. [Conclusion](#9-conclusion)
10. [Appendix: How to Run the System](#10-appendix-how-to-run-the-system)

---

## 1. Introduction

Baybayin, a traditional writing system in the Philippines, has experienced a rekindling of cultural identity and pride among Filipinos through contemporary art, tattoos, digital media and other forms of cultural expression (Cabuay, 2009). Although its use declined during the colonial period, its continued presence highlights the importance of making Baybayin more accessible to students, artists and individuals interested in learning and preserving Philippine cultural heritage. However, using Baybayin in modern times requires an understanding of its writing principles, syllabic structure, use of vowel marks known as *kudlit*, and the mark that cancels the inherent vowel of a consonant, called *virama* (The Unicode Consortium, 2025).

Transliterating Filipino text into Baybayin is not simply a matter of converting individual letters to their corresponding glyphs. Baybayin is an *abugida*, where consonant characters have an inherent vowel and vowel marks modify it. The introduction of the virama provided a way to represent consonants without their innate vowel, allowing final consonants and consonant sequences to be represented (The Unicode Consortium, 2025). Previous research explored technology integration onto Baybayin transcription — Epis et al. (2025), for example, designed a system that transmutes spoken Tagalog syllables into Baybayin using a CNN-LSTM architecture. That study established how computational techniques can support the transcription of Filipino syllables to the traditional script; the present system, by contrast, focuses on *written* Filipino text and *bidirectional* transliteration rather than speech recognition.

With this in mind, this project implements a **bidirectional Filipino–Baybayin transliteration system using a Context-Free Grammar (CFG) and Finite-State Transducers (FST)**. The CFG defines the allowed syllabic patterns of Filipino words, while the FSTs map parsed syllables to their Baybayin equivalents and convert Baybayin text back into Filipino readings. The system accounts for the virama in representing consonants without an intrinsic vowel and for the kudlit in representing the merged vowel pairs e/i and o/u. The result is a structured, automata-based approach that converts Filipino text into Baybayin and interprets Baybayin text back into Filipino — delivered as a web application with a FastAPI backend and a SvelteKit front end.

**Objectives**

1. To formalize Filipino syllabification as a Context-Free Grammar derived from the KWF *Ortograpiyang Pambansa* (Kayarian ng Pantig and Pagpapantig ng mga Salita).
2. To design and implement finite-state transducers — a deterministic Mealy machine for Filipino → Baybayin and a nondeterministic Mealy machine for Baybayin → Filipino.
3. To rank the multiple readings produced by the reverse direction using a lexical-frequency corpus.
4. To demonstrate, through a working web interface, exactly where and how the finite automata execute inside the application.

---

## 2. Related Literature

### 2.1 Filipino syllable structure and syllabification

The Komisyon sa Wikang Filipino (KWF) plays an important role in the development and standardization of Filipino orthographic conventions. Under Department of Education Order No. 34, s. 2013, the KWF produced the revised guide *Ortograpiyang Pambansa*, which standardizes graphemes, the Filipino alphabet, vowels (*patinig*), consonants (*katinig*), syllable structure (*kayarian ng pantig*), and syllabification (*pagpapantig*).

Under *Kayarian ng Pantig*, syllables are described as combinations of patinig (P) and katinig (K): **P, KP, PK, KPK, KKP, PKK, KPKK, KKPK, KKPKK, KKPKKK**. Under *Pagpapantig ng mga Salita*, rules determine where syllable boundaries fall for consecutive vowels, consecutive consonants, consonant clusters, and the digraph **ng**, which is one consonant and must not be split into *n* + *g*. These two components complement each other: *Kayarian* describes the possible shapes of syllables, while *Pagpapantig* determines how words are divided into those syllables. This project formalizes both as a **Context-Free Grammar**, which is parsed by a recursive-descent parser before any transliteration occurs.

The division of syllables into onset and rhyme (nucleus + coda) dates to Pike & Pike (1947) and permeates modern computational linguistics. Treating syllabification as a *parsing* problem with a CFG — rather than as a labeling decision — follows Müller (2002), who used a (P)CFG to syllabify English and German orthography, and Caroro et al. (2020), who extended the CFG approach to a Philippine language (Visayan-Cebuano). The present system applies the same idea to Filipino, and pairs it with finite-state transliteration.

### 2.2 Baybayin and its computational treatment

Baybayin descends from the Brahmic family via Pallava and Kawi and is conventionally dated to c. 1300 CE. Its seventeen characters comprise three vowels (a, i/e, o/u) and fourteen syllabic consonants (ka, ga, nga, ta, da, na, pa, ba, ma, ya, la, wa, sa, ha). Each consonant carries an inherent /a/, modified by the kudlit written above for /i/ or /e/ and below for /o/ or /u/; thus the script merges /i/ with /e/ and /o/ with /u/. Spanish missionaries later added the krus-kudlit, or virama (U+1714), to cancel the inherent vowel. The Unicode Consortium encodes Baybayin in the "Tagalog" block, **U+1700–U+171F**.

Gutkin et al. (2022) extended the Nisaba library to process Baybayin within its Brahmic family of scripts, "allowing the finite-state machinery for normalization, form checking, and transliteration." That work is the direct precedent for representing Baybayin transliteration with **finite-state transducers** — the same formalism adopted here. Because Baybayin transliteration in the reverse direction is inherently **one-to-many** (a single glyph sequence admits several Filipino readings), a finite-state *nondeterministic* transducer naturally enumerates the candidate set, which a frequency ranker then orders.

---

## 3. Scope and Limitations

**In scope**

- Input alphabet: the modern 28-letter Filipino alphabet (case-insensitive, including ñ and the ng digraph), and Baybayin text in the Unicode Tagalog block (U+1700–U+171F) including kudlit and virama.
- Syllabification of Filipino words according to the KWF rules formalized as a CFG.
- Filipino → Baybayin: exactly **one** output string per input (deterministic).
- Baybayin → Filipino: a **finite set of top-k readings** ranked by corpus frequency.
- Nativized Spanish/English loanwords that follow Filipino orthography.

**Out of scope (passed through untransliterated)**

- Non-nativized foreign words whose consonants (c, f, j, q, v, x, z) have no Baybayin equivalent.
- Acronyms, numerical expressions, abbreviations, punctuation, and emojis — preserved verbatim in the output.
- Rules and orthographic cases outside the defined KWF grammar.

---

## 4. System Architecture (Automaton)

### 4.1 Overall architecture

![System Architecture](images/06-system-architecture.png)

**Figure 1.** System architecture of the CFG-FST transliteration framework. Finite-Automaton components are highlighted.

The system is a three-tier application:

1. **Client — SvelteKit Web Interface** (`altproject-frontend/src/routes/+page.svelte`). The user chooses a direction with the *Filipino to Baybayin* / *Baybayin to Filipino* toggle, types into the left text area, and reads the result in the right text area. In the reverse direction, a **Candidates** card lists the ranked readings with their probabilities. Every keystroke triggers an HTTP `POST` with a JSON body.

2. **API Service — FastAPI** (`src/altproject/api.py`). Two POST endpoints wrap the pipeline: `/api/filipino-to-baybayin` (returns `result`) and `/api/baybayin-to-filipino` (returns `candidates`), plus a `/health` check. The API validates input with Pydantic models and invokes the pipeline once per request.

3. **Pipeline** (`src/altproject/pipeline.py`) — the core, composed of four ordered stages:

   | # | Stage | File | Formalism |
   |---|-------|------|-----------|
   | 1 | **Tokenizer** | `core/tokenizer.py` | Finite-state character classification (acceptor-style scan); splits on whitespace and groups characters into Filipino/Baybayin vs. non-Filipino runs; treats `ng` as a single grapheme |
   | 2 | **CFG Syllabifier** | `core/syllable.py` | **Context-Free Grammar** parsed by recursive descent (onset–nucleus–coda) — *not* an F.A. |
   | 3 | **Finite-State Transducer** | `core/fst.py` | **The Finite Automata of this project**: deterministic Mealy machine (forward), nondeterministic Mealy machine (reverse) |
   | 4 | **Frequency Ranker** | `core/ranker.py` | Softmax over Zipf scores from `data/dataset_cleaned.csv` + top-k beam search (reverse only) |

**Data flow — forward direction (green lane):** UI → `POST /api/filipino-to-baybayin` → Tokenizer → CFG Syllabifier → **Mealy machine M₁** → concatenated Baybayin string → UI.

**Data flow — reverse direction (blue lane):** UI → `POST /api/baybayin-to-filipino` → Tokenizer → **Nondeterministic Mealy machine M₂** (all paths explored) → Frequency Ranker → top-k readings → UI.

### 4.2 The Finite Automata (Automaton section)

![Finite Automata state diagrams](images/07-finite-automata-state-diagrams.png)

**Figure 2.** State diagrams of the two Mealy machines implemented in `core/fst.py`. (a) The deterministic machine M₁ used in the Filipino → Baybayin direction. (b) The nondeterministic machine M₂ used in the Baybayin → Filipino direction.

Both automata are **Mealy machines** — finite-state transducers that emit an output symbol *on each transition* (rather than only at accepting states), which is exactly what transliteration requires: each input grapheme consumed produces Baybayin (or Filipino) output as the machine moves.

#### 4.2.1 Formal description of M₁ — Filipino → Baybayin (deterministic)

M₁ = (Q, Σ, δ, q₀, λ):

- **States Q** (|Q| = 33):
  - `q0` — start state (no syllable position consumed yet)
  - `q_onset_c` — one state per consonant grapheme *c* ∈ {b, k, d, g, h, l, m, n, ng, p, r, s, t, w, y} (15 states) — "a consonant has been read, expecting its vowel"
  - `q_nucleus` — a vowel has been read; the syllable's peak is complete
  - `q_coda_c` — one state per consonant (15 states) — "a closing consonant has been read"
  - `q_done` — final state (double circle in Figure 2a)
- **Input alphabet Σ**: the 15 consonant graphemes, the 5 vowels {a, e, i, o, u}, and the end-of-syllable marker **EOS** (represented in code as `None`, fed once after the last grapheme of each syllable). |Σ| = 21.
- **Output alphabet Γ**: the 17 Baybayin letters (U+1700–U+170D range used by the maps), the kudlit marks **U+1712** (i/e) and **U+1713** (o/u), the virama **U+1714**, and ε (empty output).
- **Transition function δ**: Q × Σ → Q — *single-valued* (deterministic), built programmatically in `FilipinoToBaybayinFST.__init__`.
- **Output function λ**: Q × Σ → Γ* — emitted per transition (Mealy).

Representative transitions of M₁ (input / output), as encoded in the transition table:

| Current state | Input | Next state | Output | Rule encoded |
|---|---|---|---|---|
| `q0` | vowel *v* | `q_nucleus` | Baybayin glyph of *v* (ᜀ/ᜁ/ᜂ) | independent vowel |
| `q0` | consonant *c* | `q_onset_c` | glyph of *c* (ᜊ, ᜃ, …) | syllable onset |
| `q_onset_c` | `a` | `q_nucleus` | **ε** | inherent /a/ — no mark needed |
| `q_onset_c` | `e` / `i` | `q_nucleus` | **ᜒ** (U+1712) | kudlit above |
| `q_onset_c` | `o` / `u` | `q_nucleus` | **ᜓ** (U+1713) | kudlit below |
| `q_onset_c` | consonant *c′* | `q_onset_c′` | **᜔** + glyph(*c′*) | consonant cluster / closed syllable |
| `q_onset_c` | **EOS** | `q_done` | **᜔** | word ends on a bare consonant → virama |
| `q_nucleus` | consonant *c* | `q_coda_c` | glyph of *c* | coda begins |
| `q_nucleus` | **EOS** | `q_done` | **ε** | syllable ends in a vowel |
| `q_coda_c` | **EOS** | `q_done` | **᜔** | final consonant is vowel-less → virama |
| `q_coda_c` | consonant *c′* | `q_coda_c′` | **᜔** + glyph(*c′*) | coda cluster |
| `q_done` | **EOS** | `q_done` | **ε** | idempotent finish |

Because δ is single-valued and every accepted syllable is driven from `q0` to `q_done`, the forward direction produces **exactly one** Baybayin string per input — matching the system requirement.

#### 4.2.2 Formal description of M₂ — Baybayin → Filipino (nondeterministic)

M₂ = (Q, Σ, Δ, q₀, λ) where Δ ⊆ Q × Σ × Q × Γ* is now a **relation**, not a function:

- **States Q** (|Q| = 16): `q0` plus `q_c` for each of the 15 consonant letters.
- **Input alphabet Σ**: the Baybayin consonant glyphs, the three independent-vowel glyphs (ᜀ, ᜁ, ᜂ), kudlit ᜒ/ᜓ, virama ᜔, and EOS. |Σ| ≈ 22.
- **Output alphabet Γ**: Latin letters {a, e, i, o, u} ∪ {b, k, d, g, h, l, m, n, ng, p, r, s, t, w, y} and ε.
- **Nondeterminism** (the source of ambiguity in Figure 2b):
  1. **Kudlit ambiguity** — from any `q_c`, input **ᜓ** admits *two* transitions: one emitting `o`, one emitting `u` (similarly ᜒ → {e, i}). One written form, two readings.
  2. **Inherent-vowel ambiguity** — from `q_c`, **EOS** emits `a` (a consonant-final Baybayin word may read with its inherent vowel), while a following consonant glyph emits `a` + consonant (the implicit vowel *between* consonants), and virama emits ε (no vowel).
  3. **Independent-vowel ambiguity** — ᜁ → {e, i} and ᜂ → {o, u} each fork into two outputs.

M₂ runs **all** transitions in parallel (a subset construction over output strings), yielding a finite set of candidate readings per token; the Frequency Ranker then orders them (Section 5.2, Section 6.4).

#### 4.2.3 Where each formalism applies (summary)

| Component | Formalism | Role |
|---|---|---|
| Tokenizer | Finite-state character classification | Accepts/rejects character runs (Filipino, Baybayin, or other); one grapheme per step |
| Syllabifier | **CFG** + recursive-descent parser | Derives syllable structure (Onset·Nucleus·Coda) — deliberately *not* an F.A., because the language of well-formed syllables is context-free |
| `fst.py` forward | **Deterministic Mealy machine M₁** | Syllable → Baybayin, exactly one output |
| `fst.py` reverse | **Nondeterministic Mealy machine M₂** | Baybayin → all Filipino readings |
| Ranker | Statistical (softmax + beam) | Orders M₂'s output; not an F.A. |

---

## 5. Pseudocode

> **Legend:** steps marked **▶ FA** execute inside a finite automaton; steps marked **▶ CFG** execute inside the context-free parser; all other steps are ordinary application logic.

### 5.1 Overall methodology

```
PROCEDURE FilipinoToBaybayin(sentence):
    ── Normalization ─────────────────────────────────────────────
    sentence ← lowercase(sentence)

    ── Stage 1: finite-state tokenization ────────────────────────
    ▶ FA  tokens ← Tokenizer.scan(sentence)
          # DFA-style scan: each character is classified by the
          # current character class; runs of Filipino letters become
          # LATIN_FILIPINO tokens, non-Filipino runs become
          # LATIN_NONFILIPINO, whitespace preserved

    parts ← empty list
    FOR EACH token IN tokens:
        IF token is not LATIN_FILIPINO:
            parts.append( KEEP(token) )            # passthrough
            CONTINUE

        ── Stage 2: CFG syllabification ──────────────────────────
        ▶ CFG TRY:
              syllables ← RecursiveDescentParse(token)   # S → Word → Syllable+
              parts.append( SYLLABLES(syllables) )       # Word → Syllable Word | Syllable
          CATCH SyllableParseError:                      # Syllable → Onset Nucleus Coda
              parts.append( KEEP(token) )                 # foreign word → passthrough

    ── Stage 3: finite-state transliteration ─────────────────────
    outputs ← empty list
    FOR EACH part IN parts:
        IF part is passthrough:
            outputs.append( part.text ); CONTINUE
        ▶ FA  TRY:
                  baybayin ← M₁.runOverSyllables(part.syllables)
              CATCH TransitionError:                # unmapped consonant (c,f,j,…)
                  outputs.append( REJOIN(part.syllables) )   # falls back to Latin

    RETURN concat(outputs)
```

```
PROCEDURE BaybayinToFilipino(baybayinText, top_k):
    ── Stage 1: finite-state tokenization ────────────────────────
    ▶ FA  tokens ← Tokenizer.scanBaybayin(baybayinText)
          # accepts code points in U+1700–U+171F as BAYBAYIN_FILIPINO

    candidates ← empty list
    FOR EACH token IN tokens:
        IF token is not BAYBAYIN_FILIPINO:
            candidates.append( { token.text } ); CONTINUE      # passthrough set
        ▶ FA  TRY:
                  readings ← M₂.run(token.graphemes + [EOS])   # ALL paths in parallel
                  candidates.append( readings )                 # finite set
              CATCH TransitionError:
                  candidates.append( { token.text } )

    ── Stage 4: frequency ranking ────────────────────────────────
    ranked ← BeamSearchTopK(candidates, k = top_k)
              # per-token softmax over corpus Zipf scores,
              # combined across tokens, keep top_k products
    RETURN ranked          # [(reading, probability), …]
```

### 5.2 Finite-automaton execution (the F.A. parts in detail)

```
── M₁: deterministic Mealy machine, one syllable ────────────────
▶ FA  PROCEDURE RunSyllable(syllable):
          state ← q0
          output ← ε
          graphemes ← ToGraphemes(syllable)     # "ng" folded to one symbol
          FOR i ← 0 TO LENGTH(graphemes):       # read one grapheme per step
              symbol ← graphemes[i]
              output ← output + λ(state, symbol)     # Mealy output
              state   ← δ(state, symbol)             # single next state
          output ← output + λ(state, EOS)            # close the syllable
          IF state ≠ q_done THEN RAISE TransitionError
          RETURN output

── M₂: nondeterministic Mealy machine, one token ────────────────
▶ FA  PROCEDURE RunToken(graphemes):
          active ← { (q0, ε) }                   # set of (state, output) pairs
          FOR symbol IN graphemes + [EOS]:
              next ← ∅
              FOR (state, out) IN active:        # explore every path at once
                  FOR (state′, piece) IN Δ(state, symbol):   # 1, 2 or more branches
                      next ← next ∪ { (state′, out + piece) }
              active ← next                      # parallel frontier advance
          RETURN { out : (state, out) ∈ active } # all complete readings
```

```
── Construction of δ (how the automaton is built) ────────────────
▶ FA  PROCEDURE BuildM₁():
          FOR each vowel v:            δ(q0, v)        ← (q_nucleus, glyph(v))
          FOR each consonant c:        δ(q0, c)        ← (q_onset_c, glyph(c))
          FOR each consonant c:
              δ(q_onset_c, a)         ← (q_nucleus, ε)          # inherent vowel
              δ(q_onset_c, e|i)       ← (q_nucleus, KUDLIT_EI)  # ᜒ
              δ(q_onset_c, o|u)       ← (q_nucleus, KUDLIT_OU)  # ᜓ
              FOR each consonant c′:   δ(q_onset_c, c′) ← (q_onset_c′, VIRAMA+glyph(c′))
              δ(q_onset_c, EOS)       ← (q_done, VIRAMA)        # bare final consonant
              δ(q_nucleus, c)         ← (q_coda_c, glyph(c))
              δ(q_coda_c, EOS)        ← (q_done, VIRAMA)
              FOR each consonant c′:   δ(q_coda_c, c′) ← (q_coda_c′, VIRAMA+glyph(c′))
          δ(q_nucleus, EOS) ← (q_done, ε)          # vowel-final syllable
          δ(q_done,   EOS) ← (q_done, ε)           # idempotent
```

### 5.3 CFG syllabification (context-free, *not* finite-state)

```
── CFG from Ortograpiyang Pambansa (Kayarian ng Pantig) ──────────
▶ CFG  Word        → Syllable Word | Syllable
       Syllable    → Onset Nucleus Coda
       Onset       → ε | K | Cluster
       Nucleus     → P
       Coda        → ε | K | K K | K K K
       Cluster     → bl|br|dr|dy|fl|fr|gl|gr|kl|kr|kw|pl|pr|pw|py|sw|sy|tr|ts|tw|ty
       P           → a | e | i | o | u
       K           → b|c|d|f|g|h|j|k|l|m|n|ng|ñ|p|q|r|s|t|v|w|x|y|z

▶ CFG  PROCEDURE ParseWord(token):
           syllables ← empty
           WHILE not at end of token:
               onset  ← parse Onset()      # ε, one K, or a Cluster
               nucleus← parse Nucleus()    # must be a patinig, else error
               coda   ← parse Coda(onset)  # KWF boundary rules 1–5
               syllables.append(onset+nucleus+coda)
           RETURN syllables
       # SyllableParseError ⇒ word is not valid Filipino orthography
       #                     ⇒ pass through untransliterated
```

> The CFG is essential but it is **not** an F.A.: coda length in the KWF rules depends on the following context (lookahead of up to five characters, reduplication exceptions), which is not regular. The F.A.s operate *after* parsing, on the flat syllable sequences — a clean division of labor: **CFG decides where the syllable boundaries are; the F.A. decides what each syllable is written as.**

---

## 6. Methodology — Code Implementation Documentation

> Each feature below follows the required flow: **(1) App Interface Screenshot → (2) Code Snippet → (3) Descriptive Breakdown**.

### 6.1 Feature: Application interface and direction toggle

**(1) App Interface Screenshot**

![Application interface](images/01-app-interface.png)

**Figure 3.** Initial interface of the Baybayin Transliteration web application: a connected-button mode toggle, an editable input area (left) and a read-only output area (right).

**(2) Code Snippet** — `altproject-frontend/src/routes/+page.svelte`

```svelte
<script lang="ts">
    const API_URL = ""            // relative: Vite proxies /api to the backend

    const TransliterationMode = { FilToBay: 0, BayToFil: 1 };
    let currentMode = $state(TransliterationMode.FilToBay);
    let userText    = $state("");
    let machineText = $state("");
    let candidates  = $state([]);

    // Re-translate on every change of the input (Svelte 5 rune effect)
    $effect(() => {
        if (userText.trim().length == 0) { machineText = ""; candidates = []; return; }
        transliterate(userText);
    });

    // Swapping direction carries the current output back as the new input
    $effect.pre(() => {
        if (currentMode == previousMode) return;
        previousMode = currentMode;
        userText = machineText;
    });
</script>

<ConnectedButtons>
    <Button size="m" label>
        <input type="radio" value={TransliterationMode.FilToBay} bind:group={currentMode} />
        Filipino to Baybayin
    </Button>
    <Button size="m" label>
        <input type="radio" value={TransliterationMode.BayToFil} bind:group={currentMode} />
        Baybayin to Filipino
    </Button>
</ConnectedButtons>
```

**(3) Descriptive Breakdown**

When the page loads, `currentMode` defaults to *Filipino to Baybayin* and both text areas are empty (Figure 3). The two radio buttons are bound to `currentMode` with Svelte's `bind:group`; flipping the toggle does not clear the screen — the `$effect.pre` block detects the mode change and copies the current output (`machineText`) into the input (`userText`), so the user can immediately read the same phrase in the other direction. The `$effect` block watches `userText`: whenever it is non-empty it calls `transliterate(userText)`, which performs an asynchronous `fetch` to the backend. Clearing the input resets both the output and the candidate list. `API_URL` is an empty string, so requests go to the same origin (`/api/...`) and are proxied by the Vite dev server to the FastAPI backend on port 8000 — this keeps the front end and API decoupled while working in any hosting environment.

---

### 6.2 Feature: Filipino → Baybayin transliteration (forward F.A. running)

**(1) App Interface Screenshot**

![Filipino to Baybayin](images/02-filipino-to-baybayin.png)

**Figure 4.** The forward direction in action: input **“mabuhay ang bayan”** is transliterated live to **ᜋᜊᜓᜑᜌ᜔ ᜀᜅ᜔ ᜊᜌᜈ᜔** by the deterministic Mealy machine M₁.

**(2) Code Snippets**

`src/altproject/api.py` — endpoint that triggers the pipeline:

```python
@app.post("/api/filipino-to-baybayin")
def filipino_to_baybayin(request: TransliterationRequest):
    result = pipeline.from_filipino(request.text)
    return { "input": request.text, "result": result }
```

`src/altproject/pipeline.py` — forward pipeline:

```python
def from_filipino(self, sentence: str):
    tokens: list[Token] = Tokenizer.from_filipino(sentence)

    parts: list[Part] = []
    for token in tokens:
        if token.token_type != TokenType.LATIN_FILIPINO:
            parts.append(Part(token, False))            # non-Filipino → passthrough
            continue
        try:
            syllables = self.syllabifier.from_word(token)   # ▶ CFG
            parts.append(Part(syllables, True))
        except SyllableParseError:
            parts.append(Part(token, False))               # not parsable → passthrough

    outputs = []
    for part in parts:
        if not isinstance(part.part, list) and not part.is_parsable:
            outputs.append(part.part)
            continue
        try:
            transliterated = self.f2b_fst.from_syllables(part.part)   # ▶ FA (M₁)
            outputs.append(transliterated)
        except TransitionError:
            outputs.append(part.part)                   # unmappable → keep syllables

    flatten = []
    for output in outputs:
        if not isinstance(output, list):
            flatten.append(str(output)); continue
        flatten.extend(output)
    return "".join(flatten)
```

`src/altproject/core/fst.py` — the automaton walk:

```python
class MealyMachine[OutputT]:
    def __init__(self, initial_state: str, delta: dict[tuple[str, str], Transition[OutputT]]):
        self.delta = delta
        self.initial_state = initial_state
        self.state = initial_state

    def reset(self):
        self.state = self.initial_state

    def step(self, move: str) -> OutputT:               # ▶ FA: one transition
        try:
            transition = self.delta[(self.state, move)]
            self.state = transition.next_state
        except KeyError:
            raise TransitionError(
                f"Could not transition from '{self.state}' on '{move}'")
        return transition.output                          # Mealy output λ(state, input)

class FilipinoToBaybayinFST:
    def from_syllable(self, syllable: str) -> str:
        self.machine.reset()
        output = ""
        tokenized = Tokenizer.to_grapheme(syllable)      # "ng" is one grapheme
        for i in range(len(tokenized) + 1):              # +1 → feed EOS at the end
            c = tokenized[i] if i != len(tokenized) else self.EOS
            output += self.machine.step(c)
        return output
```

**(3) Descriptive Breakdown — exactly what happens when you type “mabuhay ang bayan”**

1. **Front end.** The `$effect` in `+page.svelte` fires and `transliterate("mabuhay ang bayan")` issues `POST /api/filipino-to-baybayin` with `{"text": "mabuhay ang bayan"}`.
2. **API.** FastAPI validates the body into `TransliterationRequest` and calls `pipeline.from_filipino(...)`.
3. **Tokenization (▶ FA-style scan).** `Tokenizer.from_filipino` lowercases the text, splits on whitespace, then scans each word character-by-character: every grapheme is tested against `PATINIG ∪ KATINIG` (the Filipino alphabet); consecutive same-class characters are grouped into one token. The digraph `ng` is folded into a single grapheme by `to_grapheme`, so *ang* becomes `[a, ng]` rather than `[a, n, g]`. Whitespace is preserved as its own token so output spacing matches input spacing.
4. **CFG syllabification (▶ CFG).** Each `LATIN_FILIPINO` token enters the recursive-descent parser:

   | Input word | Derivation | Syllables |
   |---|---|---|
   | `mabuhay` | (m)a·(b)u·(h)ay — onset/nucleus/coda per KWF rules | `ma`, `bu`, `hay` |
   | `ang` | ε·a·(ng) — empty onset before a vowel; `ng` closes the syllable | `a`, `ng` |
   | `bayan` | (b)a·(y)a·(n) — coda `n` only at word end | `ba`, `yan` |

   If a word cannot be derived (e.g. *chrome*, where `ch` is not a legal onset cluster), `SyllableParseError` is raised and the token is passed through untouched (see Feature 6.3).
5. **Finite-state transliteration (▶ FA — M₁ executes here).** For every syllable, `from_syllable` **resets the machine to q₀** and feeds one grapheme per `step()` call, followed by one `EOS` step. A worked trace for *mabuhay*:

   | Step | Current state | Input | Output emitted | Next state |
   |---|---|---|---|---|
   | 1 | `q0` | `m` | ᜋ (ma glyph) | `q_onset_m` |
   | 2 | `q_onset_m` | `a` | ε (inherent vowel) | `q_nucleus` |
   | 3 | `q_nucleus` | **EOS** | ε | `q_done` → syllable **"ma" = ᜋ** |
   | 4 | `q0` | `b` | ᜊ | `q_onset_b` |
   | 5 | `q_onset_b` | `u` | **ᜓ** (kudlit below) | `q_nucleus` |
   | 6 | `q_nucleus` | **EOS** | ε | `q_done` → syllable **"bu" = ᜊᜓ** |
   | 7 | `q0` | `h` | ᜑ | `q_onset_h` |
   | 8 | `q_onset_h` | `a` | ε | `q_nucleus` |
   | 9 | `q_nucleus` | `y` | ᜌ | `q_coda_y` |
   | 10 | `q_coda_y` | **EOS** | **᜔** (virama kills inherent vowel) | `q_done` → syllable **"hay" = ᜑᜌ᜔** |

   Concatenating the per-syllable outputs gives **ᜋ + ᜊᜓ + ᜑᜌ᜔ = ᜋᜊᜓᜑᜌ᜔** — exactly the string shown in Figure 4. The same walk yields `ang → ᜀ + ᜅ᜔` and `bayan → ᜊ + ᜌᜈ᜔`.
6. **Response.** The parts are flattened and joined — syllable outputs concatenated, passthrough tokens kept verbatim — and returned as `{"input": …, "result": "ᜋᜊᜓᜑᜌ᜔ ᜀᜅ᜔ ᜊᜌᜈ᜔"}`. The front end assigns it to `machineText`, and the read-only right text area renders it (using the bundled Noto Sans Tagalog font so the glyphs display on any machine).

---

### 6.3 Feature: Untransliterated tokens pass through

**(1) App Interface Screenshot**

![Untransliterated pass-through](images/03-untransliterated-pass-through.png)

**Figure 5.** Mixed input **“i love you”** → **ᜁ love ᜌᜓᜂ**. The English word *love* is preserved verbatim while the Filipino-surrounding words are transliterated.

**(2) Code Snippets**

`src/altproject/pipeline.py` — fallbacks that keep the original text:

```python
except SyllableParseError:
    # Not parsable
    parts.append(Part(token, False))
...
except TransitionError:
    # Not transliteratable
    outputs.append(part.part)
```

`src/altproject/core/tokenizer.py` — classification that decides what may enter the F.A.:

```python
is_valid_filipino = lambda x: (x in (Syllabifier.KATINIG | Syllabifier.PATINIG))

# runs of same-class graphemes become one token
if valid != valid_new:
    tokens.append(Token(current,
        TokenType.LATIN_FILIPINO if valid else TokenType.LATIN_NONFILIPINO))
```

**(3) Descriptive Breakdown**

Two guard-rails protect the pipeline. **First**, the tokenizer only labels runs of the 28 Filipino letters as `LATIN_FILIPINO`; digits, punctuation, and symbols become `LATIN_NONFILIPINO` and never reach the grammar. **Second**, even a token that *does* enter the parser can fail in one of two places, and each failure has a defined fallback:

- *Grammar failure* — `SyllableParseError` is raised when no legal derivation exists (e.g. **chrome**: the parser needs a vowel after the onset and `ch` is not a cluster in the KWF list). The whole token is kept as-is.
- *Automaton failure* — `TransitionError` is raised when M₁ has no transition for an input symbol (e.g. **v** in *love*: the Baybayin alphabet has no equivalent, so `δ(q0, v)` is undefined). The pipeline catches the error and re-joins the token's syllables, which reproduces the original Latin word.

In Figure 5 the visible result proves all three paths running in one sentence: `i` is a legal Filipino vowel → ᜁ; `love` parses but hits the undefined `v` transition inside M₁ → falls back to “love”; `you` syllabifies as `yo|u` → the machine walks `q0→q_onset_y→q_nucleus→q_done` emitting ᜌᜓ, then the independent vowel `u` → ᜂ. Output: **ᜁ love ᜌᜓᜂ**. The automaton never crashes and never fabricates glyphs — invalid input simply exits the finite-state path.

---

### 6.4 Feature: Baybayin → Filipino with ranked candidates (reverse F.A. running)

**(1) App Interface Screenshot**

![Baybayin to Filipino candidates](images/04-baybayin-to-filipino-candidates.png)

**Figure 6.** The reverse direction: input **ᜋᜊᜓᜑᜌ᜔** produces two readings — **mabuhay (0.957)** and **mabohay (0.043)** — generated by the nondeterministic Mealy machine M₂ and ordered by the Frequency Ranker.

**(2) Code Snippets**

`src/altproject/core/fst.py` — nondeterministic execution:

```python
class NondeterministicMealyMachine[OutputT]:
    def run(self, inputs: list[str | None]) -> OutputT:
        active = {(self.initial_state, "")}            # set of (state, output-so-far)

        for move in inputs:                            # one input symbol at a time
            nxt = set()
            for state, out in active:                  # every live path …
                try:
                    for t in self.delta[(state, move)]:    # … may fork into several
                        nxt.add((t.next_state, out + t.output))
                except KeyError:
                    raise TransitionError(
                        f"Could not transition from '{state}' on '{move}'")
            active = nxt                               # advance the whole frontier

        return {out for _, out in active}              # all complete readings

# the ambiguous transition that creates the branches:
# δ(q_b, KUDLIT_OU) = [ Transition(q0, "o"), Transition(q0, "u") ]
```

`src/altproject/core/ranker.py` — ranking the finite candidate set:

```python
def rank(self, word: str) -> float:
    return self.rank_lookup.get(word, 1.5)     # Zipf score from dataset_cleaned.csv

def _softmax(self, scores):                     # turn scores into probabilities
    ...
def from_sets(self, sets: list[set[str]], top_k=1):
    ranked = [self._rank_set(s) for s in sets]  # softmax within each token
    beam = [([], 1.0)]
    for rank in ranked:                         # beam search across tokens
        new_beam = []
        for words, prob in beam:
            for word, p in rank:
                new_beam.append((words + [word], prob * p))
        beam = new_beam[:top_k]
    return sorted(beam, key=lambda x: -x[1])
```

**(3) Descriptive Breakdown — how “ᜋᜊᜓᜑᜌ᜔” becomes “mabuhay (0.957)”**

1. **Front end.** With *Baybayin to Filipino* active, `transliterate` posts `{"text": "ᜋᜊᜓᜑᜌ᜔", "top_k": 5}` to `/api/baybayin-to-filipino`.
2. **Tokenization.** `Tokenizer.from_baybayin` scans code points: everything in U+1700–U+171F becomes one `BAYBAYIN_FILIPINO` token — the six graphemes `ᜋ ᜊ ᜓ ᜑ ᜌ ᜔`.
3. **Finite-state execution (▶ FA — M₂ executes here).** `from_token` appends **EOS** and calls `machine.run(...)`. The frontier evolves:

   | Input | Frontier (state : output) | Note |
   |---|---|---|
   | *(start)* | `q0 : ""` | |
   | `ᜋ` | `q_m : "m"` | consonant → state remembers it |
   | `ᜊ` | `q_b : "mab"` | consonant after consonant emits the implicit **a** between them |
   | `ᜓ` | `q0 : "mabo"` **and** `q0 : "mabu"` | **two branches** — kudlit OU ⇒ {o, u} |
   | `ᜑ` | `q_h : "maboh"` , `q_h : "mabuh"` | both paths advance in parallel |
   | `ᜌ` | `q_y : "mabohay"` , `q_y : "mabuhay"` | consonant after consonant → implicit **a** |
   | `᜔` (virama) | `q0 : "mabohay"` , `q0 : "mabuhay"` | virama cancels a vowel → emits ε |
   | **EOS** | `q0 : "mabohay"` , `q0 : "mabuhay"` | finish |

   The machine returns the finite set **{mabohay, mabuhay}** — the implicit `a` emitted when the two consonants `ᜊ` and `ᜑ` meet, and the kudlit vowel, together account for every letter of both readings.
4. **Ranking (Stage 4).** `FrequencyRanker` looks each candidate up in `data/dataset_cleaned.csv` (mean Zipf frequency from a curated Tagalog corpus). `mabuhay` is a real, frequent Filipino word (high Zipf score); `mabohay` is not in the corpus and receives the default low score 1.5. Softmax over the pair converts the gap into probabilities **0.957 / 0.043**, and the beam keeps the top-k combinations across tokens.
5. **Response and UI.** The API returns `candidates: [["mabuhay", 0.957…], ["mabohay", 0.043…]]`. The front end shows the highest-probability reading in the read-only field and renders every candidate as a clickable row with its rounded probability (Figure 6). Tapping a candidate copies it into the output field (`setMachineText`).

---

### 6.5 Feature: API layer that hosts the automata

**(1) App Interface Screenshot**

![API endpoints](images/05-api-endpoints-swagger.png)

**Figure 7.** FastAPI Swagger UI at `/docs`, exposing the three endpoints through which the finite automata are invoked.

**(2) Code Snippet** — `src/altproject/api.py`

```python
app = FastAPI(title="Baybayin Transliteration API")
pipeline = Pipeline()          # builds Syllabifier, M₁, M₂ and Ranker once at startup

class TransliterationRequest(BaseModel):
    text: str

class BaybayinRequest(BaseModel):
    text: str
    top_k: int = 5

@app.get("/health")
def health_check():
    return {"status": "API is running"}

@app.post("/api/filipino-to-baybayin")
def filipino_to_baybayin(request: TransliterationRequest):
    result = pipeline.from_filipino(request.text)
    return {"input": request.text, "result": result}

@app.post("/api/baybayin-to-filipino")
def baybayin_to_filipino(request: BaybayinRequest):
    result = pipeline.from_baybayin(request.text, request.top_k)
    return {"input": request.text,
            "candidates": [list(c) for c in result]}
```

**(3) Descriptive Breakdown**

A single `Pipeline` instance is constructed when the service starts: this eagerly builds the `Syllabifier`, **both finite-state transducers** (`FilipinoToBaybayinFST` constructs all 33 states and their δ table; `BaybayinToFilipinoFST` constructs its nondeterministic Δ), and the `FrequencyRanker` (which loads the frequency CSV once). Because the automata are immutable after construction, every request simply walks them — no recompilation, no global mutable state beyond the machine's cursor, which is reset per syllable (`reset()`) or per token (`run` starts from a fresh frontier). Pydantic models guarantee `text` is present and a string before the pipeline is touched; `top_k` defaults to 5. Figure 7 shows the generated OpenAPI surface that Ma'am Ria (or any consumer) can use to exercise the automata directly with *Try it out*.

---

## 7. Image Documentation: Where the Finite Automata Run

The table maps every screenshot to the exact automaton location it demonstrates:

| Figure | Screenshot | What it proves about the F.A. |
|---|---|---|
| Figure 1 | System architecture | Highlights `core/fst.py` as the F.A. stage of the pipeline, between the CFG syllabifier and the ranker |
| Figure 2 | State diagrams | The actual automata: M₁ (deterministic, 33 states) and M₂ (nondeterministic, kudlit/EOS branching) |
| Figure 3 | Initial interface | The shell where the automata's results surface (input/output areas, mode toggle) |
| Figure 4 | “mabuhay ang bayan” → ᜋᜊᜓᜑᜌ᜔ ᜀᜅ᜔ ᜊᜌᜈ᜔ | **M₁ executing**: per-syllable δ-walks with kudlit/virama outputs, end-to-end in the UI |
| Figure 5 | “i love you” → ᜁ love ᜌᜓᜂ | M₁'s **undefined-transition guard**: unmappable symbols exit the automaton and pass through |
| Figure 6 | ᜋᜊᜓᜑᜌ᜔ → mabuhay (0.957) / mabohay (0.043) | **M₂ executing**: nondeterministic kudlit branching producing a finite candidate set, then ranked |
| Figure 7 | `/docs` endpoints | The service boundary at which each automaton is invoked per request |

---

## 8. Testing and Results

All examples below were executed against the running application (backend on port 8000, front end on port 5173).

| # | Direction | Input | Output | Automaton path exercised |
|---|---|---|---|---|
| 1 | F → B | `mabuhay` | `ᜋᜊᜓᜑᜌ᜔` | M₁: ma, bu, hay — kudlit on `u`, virama on final `y` |
| 2 | F → B | `ang buhay` | `ᜀᜅ᜔ ᜊᜓᜑᜌ᜔` | M₁: empty-onset vowel syllable; `ng`-coda with virama |
| 3 | F → B | `bayan` | `ᜊᜌᜈ᜔` | M₁: coda `n` at word end → virama |
| 4 | F → B | `i love you` | `ᜁ love ᜌᜓᜂ` | M₁ undefined-transition fallback (`v`) |
| 5 | F → B | `123 bayan` | `123 ᜊᜌᜈ᜔` | Tokenizer rejects digits before the F.A. |
| 6 | B → F | `ᜋᜊᜓᜑᜌ᜔` | `mabuhay` (0.957), `mabohay` (0.043) | M₂ kudlit {o,u} fork + ranker softmax |
| 7 | B → F | `ᜋᜊᜓᜑᜌ` | `mabohaya` (0.5), `mabuhaya` (0.5) | M₂ EOS inherent-`a` branch vs. virama-less reading |

Round-trip consistency was verified: test 1 forward then reverse returns `mabuhay` as the top-ranked candidate.

---

## 9. Conclusion

The implemented system realizes the proposed CFG-FST framework end to end. A Context-Free Grammar derived from the KWF *Ortograpiyang Pambansa* performs syllabification, and two **Mealy machines** perform the transliteration itself: a deterministic machine that maps every well-formed Filipino syllable to exactly one Baybayin rendering (emitting kudlit and virama marks as transition outputs), and a nondeterministic machine that enumerates every Filipino reading of a Baybayin token before a corpus-frequency ranker orders them. Inputs outside the formal languages — foreign consonants, digits, punctuation — are handled gracefully by defined fallbacks rather than crashes, and the web interface makes the automata's behavior visible in real time: typing in either direction immediately displays the state machine's output, its candidate branches, and their probabilities.

The project demonstrates the practical value of automata theory in a cultural-heritage application: the same δ/λ formalism that underlies lexers and pattern matchers directly models the orthography of an ancient script, and a Mealy machine's per-transition outputs turn out to be a natural fit for an abugida's inherent-vowel rules.

---

## 10. Appendix: How to Run the System

**Prerequisites:** [uv](https://docs.astral.sh/uv/) (Python ≥ 3.14) and pnpm (via corepack).

```bash
# 1. Backend (FastAPI) — from the repository root
uv sync
uv run uvicorn altproject.api:app --host 0.0.0.0 --port 8000

# 2. Frontend (SvelteKit dev server)
cd altproject-frontend
pnpm install
pnpm dev            # serves http://localhost:5173 and proxies /api → :8000
```

Quick check: `curl http://localhost:8000/health` → `{"status":"API is running"}`, then open `http://localhost:5173`.

**Repository layout**

```
altproject-frontend/        SvelteKit UI (+page.svelte, vite.config.ts with /api proxy)
src/altproject/
  api.py                   FastAPI endpoints
  pipeline.py              Tokenizer → CFG → FST → Ranker orchestration
  core/fst.py              ★ Mealy machines M₁ (deterministic) and M₂ (nondeterministic)
  core/syllable.py         CFG recursive-descent syllabifier
  core/tokenizer.py        finite-state character classification
  core/ranker.py           frequency ranking (softmax + top-k beam)
data/dataset_cleaned.csv   Tagalog frequency corpus (Zipf scores)
docs/images/               Figures 1–7 used in this documentation
```

---

*End of documentation.*
