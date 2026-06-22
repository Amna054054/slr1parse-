// lr0items.js - LR(0) items, closure, goto, and canonical collection

class LR0Item {
  constructor(prodIndex, dot, production) {
    this.prodIndex = prodIndex; // index in grammar.augmented
    this.dot = dot; // position of the dot
    this.production = production; // { lhs, rhs }
    this.key = `${prodIndex}:${dot}`;
  }

  // Symbol after the dot (or null if dot is at end)
  nextSymbol() {
    if (this.dot >= this.production.rhs.length) return null;
    const sym = this.production.rhs[this.dot];
    return sym === "ε" ? null : sym;
  }

  isComplete() {
    return (
      this.dot >= this.production.rhs.length ||
      (this.production.rhs.length === 1 && this.production.rhs[0] === "ε")
    );
  }

  advance() {
    return new LR0Item(this.prodIndex, this.dot + 1, this.production);
  }

  toString() {
    const rhs = [...this.production.rhs];
    rhs.splice(this.dot, 0, "•");
    return `${this.production.lhs} -> ${rhs.join(" ")}`;
  }
}

class LR0Automaton {
  constructor(grammar) {
    this.grammar = grammar;
    this.states = []; // array of Set<LR0Item> (stored as arrays)
    this.transitions = {}; // transitions[stateIdx][symbol] = stateIdx
    this._stateMap = new Map(); // canonical key -> index
    this._build();
  }

  _itemSetKey(items) {
    return items
      .map((i) => i.key)
      .sort()
      .join("|");
  }

  _closure(items) {
    const itemMap = new Map();
    for (const item of items) itemMap.set(item.key, item);

    let changed = true;
    while (changed) {
      changed = false;
      for (const item of [...itemMap.values()]) {
        const sym = item.nextSymbol();
        if (!sym || !this.grammar.nonTerminals.has(sym)) continue;
        // Add all productions for sym
        for (let i = 0; i < this.grammar.augmented.length; i++) {
          const prod = this.grammar.augmented[i];
          if (prod.lhs !== sym) continue;
          const newItem = new LR0Item(i, 0, prod);
          if (!itemMap.has(newItem.key)) {
            itemMap.set(newItem.key, newItem);
            changed = true;
          }
        }
      }
    }
    return [...itemMap.values()];
  }

  _goto(items, symbol) {
    const moved = items
      .filter((item) => item.nextSymbol() === symbol)
      .map((item) => item.advance());
    if (moved.length === 0) return null;
    return this._closure(moved);
  }

  _build() {
    // Initial item: S' -> • S
    const startProd = this.grammar.augmented[0];
    const startItem = new LR0Item(0, 0, startProd);
    const startItems = this._closure([startItem]);

    this.states.push(startItems);
    const key0 = this._itemSetKey(startItems);
    this._stateMap.set(key0, 0);

    const queue = [0];

    while (queue.length > 0) {
      const stateIdx = queue.shift();
      const items = this.states[stateIdx];
      if (!this.transitions[stateIdx]) this.transitions[stateIdx] = {};

      // Collect all symbols after the dot
      const symbols = new Set();
      for (const item of items) {
        const sym = item.nextSymbol();
        if (sym) symbols.add(sym);
      }

      for (const sym of symbols) {
        const nextItems = this._goto(items, sym);
        if (!nextItems) continue;

        const key = this._itemSetKey(nextItems);
        let nextIdx;
        if (this._stateMap.has(key)) {
          nextIdx = this._stateMap.get(key);
        } else {
          nextIdx = this.states.length;
          this.states.push(nextItems);
          this._stateMap.set(key, nextIdx);
          queue.push(nextIdx);
        }
        this.transitions[stateIdx][sym] = nextIdx;
      }
    }
  }
}

module.exports = { LR0Item, LR0Automaton };
