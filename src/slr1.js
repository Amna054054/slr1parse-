// slr1.js - SLR(1) parse table construction and parsing

const { Grammar } = require("./grammar");
const { LR0Automaton } = require("./lr0items");

class SLR1Parser {
  constructor(grammarText) {
    const productions = Grammar.parseGrammarString(grammarText);
    this.grammar = new Grammar(productions);
    this.automaton = new LR0Automaton(this.grammar);
    this.actionTable = {}; // actionTable[state][terminal] = {type, value}
    this.gotoTable = {}; // gotoTable[state][nonTerminal] = state
    this.conflicts = [];
    this._buildTables();
  }

  _buildTables() {
    const { grammar, automaton } = this;

    for (let s = 0; s < automaton.states.length; s++) {
      this.actionTable[s] = {};
      this.gotoTable[s] = {};

      const items = automaton.states[s];
      const trans = automaton.transitions[s] || {};

      // SHIFT: for each terminal transition
      for (const [sym, nextState] of Object.entries(trans)) {
        if (grammar.terminals.has(sym)) {
          this._setAction(s, sym, { type: "shift", state: nextState });
        }
      }

      // GOTO: for each non-terminal transition
      for (const [sym, nextState] of Object.entries(trans)) {
        if (grammar.nonTerminals.has(sym)) {
          this.gotoTable[s][sym] = nextState;
        }
      }

      // REDUCE: for each complete item
      for (const item of items) {
        if (!item.isComplete()) continue;

        const prodIdx = item.prodIndex;
        const prod = grammar.augmented[prodIdx];

        // Accept: S' -> S •
        if (
          prod.lhs === grammar.augmentedStart &&
          item.dot === prod.rhs.length
        ) {
          this._setAction(s, "$", { type: "accept" });
          continue;
        }

        // Reduce on FOLLOW(lhs)
        const followSet = grammar.followSets[prod.lhs] || new Set();
        for (const terminal of followSet) {
          this._setAction(s, terminal, {
            type: "reduce",
            prodIndex: prodIdx,
            production: prod,
          });
        }
      }
    }
  }

  _setAction(state, terminal, action) {
    const existing = this.actionTable[state][terminal];
    if (existing) {
      // Conflict!
      const conflictType =
        existing.type === "shift" || action.type === "shift"
          ? "shift-reduce"
          : "reduce-reduce";
      this.conflicts.push({
        state,
        terminal,
        conflict: conflictType,
        action1: existing,
        action2: action,
      });
      // Keep existing (first come first served)
      return;
    }
    this.actionTable[state][terminal] = action;
  }

  /**
   * Parse an input string.
   * @param {string} inputStr - space-separated tokens, $ appended automatically
   * @returns {object} { accepted, steps, error }
   */
  parse(inputStr) {
    const tokens = inputStr
      .trim()
      .split(/\s+/)
      .filter((t) => t);
    tokens.push("$");

    const stack = [0]; // state stack
    const symbolStack = []; // symbol stack (for display)
    let ip = 0; // input pointer
    const steps = [];

    const addStep = (action, note = "") => {
      steps.push({
        stack: [...stack],
        symbolStack: [...symbolStack],
        input: tokens.slice(ip),
        action,
        note,
      });
    };

    let maxSteps = 500;
    while (maxSteps-- > 0) {
      const state = stack[stack.length - 1];
      const token = tokens[ip];
      const action = this.actionTable[state]?.[token];

      if (!action) {
        addStep(
          `ERROR`,
          `No action for state ${state} on '${token}'. Expected: ${Object.keys(
            this.actionTable[state] || {}
          ).join(", ")}`
        );
        return {
          accepted: false,
          steps,
          error: `Parse error at token '${token}' in state ${state}`,
        };
      }

      if (action.type === "shift") {
        addStep(`Shift ${token} → state ${action.state}`);
        symbolStack.push(token);
        stack.push(action.state);
        ip++;
      } else if (action.type === "reduce") {
        const prod = action.production;
        const rhs = prod.rhs[0] === "ε" ? [] : prod.rhs;
        const note = `${prod.lhs} → ${prod.rhs.join(" ")}`;
        addStep(`Reduce by: ${note}`);

        // Pop rhs.length symbols
        for (let i = 0; i < rhs.length; i++) {
          stack.pop();
          symbolStack.pop();
        }

        // Push lhs
        const topState = stack[stack.length - 1];
        const gotoState = this.gotoTable[topState]?.[prod.lhs];
        if (gotoState === undefined) {
          return {
            accepted: false,
            steps,
            error: `GOTO error: no entry for state ${topState} on '${prod.lhs}'`,
          };
        }
        symbolStack.push(prod.lhs);
        stack.push(gotoState);
      } else if (action.type === "accept") {
        addStep(`ACCEPT ✓`, "Input string is valid!");
        return { accepted: true, steps };
      }
    }

    return {
      accepted: false,
      steps,
      error: "Max steps exceeded — possible infinite loop",
    };
  }

  /**
   * Get parse table as a structured object for display.
   */
  getParseTableData() {
    const terminals = [...this.grammar.terminals].sort((a, b) =>
      a === "$" ? 1 : b === "$" ? -1 : a.localeCompare(b)
    );
    const nonTerminals = [...this.grammar.nonTerminals].filter(
      (nt) => nt !== this.grammar.augmentedStart
    );

    const rows = [];
    for (let s = 0; s < this.automaton.states.length; s++) {
      const row = { state: s, action: {}, goto: {} };
      for (const t of terminals) {
        const a = this.actionTable[s]?.[t];
        if (a) {
          if (a.type === "shift") row.action[t] = `s${a.state}`;
          else if (a.type === "reduce") {
            // Find original (non-augmented) production index for display
            row.action[t] = `r${a.prodIndex}`;
          } else if (a.type === "accept") row.action[t] = "acc";
        }
      }
      for (const nt of nonTerminals) {
        const g = this.gotoTable[s]?.[nt];
        if (g !== undefined) row.goto[nt] = g;
      }
      rows.push(row);
    }

    return { terminals, nonTerminals, rows };
  }

  /**
   * Get states (items) for display.
   */
  getStatesData() {
    return this.automaton.states.map((items, i) => ({
      index: i,
      items: items.map((item) => item.toString()),
      transitions: this.automaton.transitions[i] || {},
    }));
  }

  /**
   * Get FIRST and FOLLOW sets for display.
   */
  getSetsData() {
    const first = {};
    const follow = {};
    for (const nt of this.grammar.nonTerminals) {
      if (nt === this.grammar.augmentedStart) continue;
      first[nt] = [...this.grammar.firstSets[nt]];
      follow[nt] = [...this.grammar.followSets[nt]];
    }
    return { first, follow };
  }

  /**
   * Get productions list for display.
   */
  getProductions() {
    return this.grammar.augmented.map((p, i) => ({
      index: i,
      lhs: p.lhs,
      rhs: p.rhs.join(" "),
    }));
  }
}

module.exports = { SLR1Parser };
