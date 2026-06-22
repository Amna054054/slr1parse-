// grammar.js - Grammar parsing and FIRST/FOLLOW computation

class Grammar {
  constructor(productions) {
    /**
     * productions: array of { lhs: "S", rhs: ["A", "B"] }
     * The first production's LHS is the start symbol.
     */
    this.productions = productions;
    this.startSymbol = productions[0].lhs;
    this.augmentedStart = this.startSymbol + "'";

    // Augment the grammar: S' -> S
    this.augmented = [
      { lhs: this.augmentedStart, rhs: [this.startSymbol] },
      ...productions,
    ];

    this.terminals = new Set();
    this.nonTerminals = new Set();
    this._computeSymbols();

    this.firstSets = {};
    this.followSets = {};
    this._computeFirst();
    this._computeFollow();
  }

  _computeSymbols() {
    for (const prod of this.augmented) {
      this.nonTerminals.add(prod.lhs);
    }
    for (const prod of this.augmented) {
      for (const sym of prod.rhs) {
        if (!this.nonTerminals.has(sym) && sym !== "ε") {
          this.terminals.add(sym);
        }
      }
    }
    this.terminals.add("$");
  }

  // FIRST(α): set of terminals that can begin strings derived from α
  first(symbols) {
    const result = new Set();
    if (symbols.length === 0) {
      result.add("ε");
      return result;
    }

    for (const sym of symbols) {
      if (sym === "ε") {
        result.add("ε");
        break;
      }
      if (this.terminals.has(sym)) {
        result.add(sym);
        break; // terminals don't derive ε (we'll check later)
      }
      // sym is a non-terminal
      const f = this.firstSets[sym] || new Set();
      for (const t of f) {
        if (t !== "ε") result.add(t);
      }
      if (!f.has("ε")) break;
      // If we reach here, sym can derive ε, continue to next symbol
      if (sym === symbols[symbols.length - 1]) {
        result.add("ε");
      }
    }
    return result;
  }

  _computeFirst() {
    // Initialize
    for (const nt of this.nonTerminals) {
      this.firstSets[nt] = new Set();
    }

    let changed = true;
    while (changed) {
      changed = false;
      for (const prod of this.augmented) {
        const { lhs, rhs } = prod;
        const before = this.firstSets[lhs].size;

        if (rhs.length === 1 && rhs[0] === "ε") {
          this.firstSets[lhs].add("ε");
        } else {
          const f = this.first(rhs);
          for (const t of f) this.firstSets[lhs].add(t);
        }

        if (this.firstSets[lhs].size > before) changed = true;
      }
    }
  }

  _computeFollow() {
    for (const nt of this.nonTerminals) {
      this.followSets[nt] = new Set();
    }
    this.followSets[this.augmentedStart].add("$");

    let changed = true;
    while (changed) {
      changed = false;
      for (const prod of this.augmented) {
        const { lhs, rhs } = prod;
        for (let i = 0; i < rhs.length; i++) {
          const B = rhs[i];
          if (!this.nonTerminals.has(B)) continue;

          const before = this.followSets[B].size;
          const beta = rhs.slice(i + 1);
          const firstBeta = this.first(beta);

          for (const t of firstBeta) {
            if (t !== "ε") this.followSets[B].add(t);
          }

          if (firstBeta.has("ε") || beta.length === 0) {
            for (const t of this.followSets[lhs]) {
              this.followSets[B].add(t);
            }
          }

          if (this.followSets[B].size > before) changed = true;
        }
      }
    }
  }

  /**
   * Parse a grammar string like:
   *   S -> A B | C
   *   A -> a | ε
   * Returns array of {lhs, rhs} objects.
   */
  static parseGrammarString(text) {
    const productions = [];
    const lines = text.trim().split("\n").filter((l) => l.trim());
    for (const line of lines) {
      const [lhsPart, rhsPart] = line.split(/->|→/).map((s) => s.trim());
      if (!lhsPart || !rhsPart) throw new Error(`Invalid production: ${line}`);
      const lhs = lhsPart.trim();
      const alternatives = rhsPart.split("|").map((s) => s.trim());
      for (const alt of alternatives) {
        const rhs = alt === "ε" ? ["ε"] : alt.split(/\s+/);
        productions.push({ lhs, rhs });
      }
    }
    return productions;
  }
}

module.exports = { Grammar };
