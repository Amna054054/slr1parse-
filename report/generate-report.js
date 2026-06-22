const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, AlignmentType, BorderStyle, WidthType, ShadingType,
  VerticalAlign, LevelFormat, Header, Footer, PageNumber, PageBreak,
  TabStopType, TabStopPosition
} = require('docx');
const fs = require('fs');
const path = require('path');

// ── Helpers ──
const h1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  children: [new TextRun({ text, font: 'Arial', size: 32, bold: true })]
});

const h2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  children: [new TextRun({ text, font: 'Arial', size: 26, bold: true })]
});

const para = (text, opts = {}) => new Paragraph({
  children: [new TextRun({ text, font: 'Arial', size: 22, ...opts })],
  spacing: { after: 120 }
});

const bullet = (text) => new Paragraph({
  numbering: { reference: 'bullets', level: 0 },
  children: [new TextRun({ text, font: 'Arial', size: 22 })],
  spacing: { after: 80 }
});

const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

const border = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' };
const borders = { top: border, bottom: border, left: border, right: border };

const cell = (text, isHeader = false, width = 1560) => new TableCell({
  borders,
  width: { size: width, type: WidthType.DXA },
  shading: { fill: isHeader ? '1F4E79' : 'F5F5F5', type: ShadingType.CLEAR },
  margins: { top: 80, bottom: 80, left: 120, right: 120 },
  verticalAlign: VerticalAlign.CENTER,
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, font: 'Arial', size: 20, bold: isHeader, color: isHeader ? 'FFFFFF' : '000000' })]
  })]
});

// ──────────────────────────────────────────────
const doc = new Document({
  numbering: {
    config: [{
      reference: 'bullets',
      levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 720, hanging: 360 } } } }]
    }]
  },
  styles: {
    default: { document: { run: { font: 'Arial', size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 32, bold: true, font: 'Arial', color: '1F4E79' },
        paragraph: { spacing: { before: 360, after: 180 }, outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: '1F4E79', space: 4 } } } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 26, bold: true, font: 'Arial', color: '2E74B5' },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 } }
    ]
  },
  sections: [{
    properties: {
      page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }
    },
    headers: {
      default: new Header({ children: [new Paragraph({
        children: [
          new TextRun({ text: 'SLR(1) Parser — Compiler Construction Project', font: 'Arial', size: 18, color: '2E74B5' }),
          new TextRun({ text: '\t', font: 'Arial' }),
          new TextRun({ text: 'CLO 4', font: 'Arial', size: 18, color: '999999' })
        ],
        tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
        border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: 'CCCCCC', space: 2 } }
      })] })
    },
    footers: {
      default: new Footer({ children: [new Paragraph({
        children: [
          new TextRun({ text: 'Department of Computer Science', font: 'Arial', size: 18, color: '999999' }),
          new TextRun({ text: '\tPage ', font: 'Arial', size: 18, color: '999999' }),
          new TextRun({ children: [PageNumber.CURRENT], font: 'Arial', size: 18, color: '999999' })
        ],
        tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }]
      })] })
    },
    children: [

      // ── TITLE PAGE ──
      new Paragraph({ spacing: { before: 1440, after: 0 }, children: [new TextRun('')] }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 240 },
        children: [new TextRun({ text: 'SLR(1) Parser', font: 'Arial', size: 56, bold: true, color: '1F4E79' })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
        children: [new TextRun({ text: 'Implementation and Analysis of Parsing Techniques', font: 'Arial', size: 28, color: '2E74B5' })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new TextRun({ text: 'Compiler Construction — CLO 4', font: 'Arial', size: 22, color: '666666' })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new TextRun({ text: 'Project Title: Implementation and Analysis of Parsing Techniques', font: 'Arial', size: 22, color: '666666' })]
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [new TextRun({ text: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), font: 'Arial', size: 22, color: '999999' })]
      }),
      pageBreak(),

      // ── 1. INTRODUCTION ──
      h1('1. Introduction'),
      para('Parsing is a fundamental phase of compiler design. After lexical analysis tokenizes source code, the parser verifies that the token sequence conforms to the formal grammar of the programming language. This project implements the SLR(1) parsing technique — one of the most widely used bottom-up parsing methods — and provides a fully interactive web-based tool to demonstrate its operation.'),
      para('The SLR(1) parser (Simple LR with 1 lookahead token) is an enhancement of the basic LR(0) parser. It uses FOLLOW sets to resolve reduce actions, making it more powerful than LR(0) while remaining simpler to construct than CLR(1) and LALR(1) parsers.'),

      h2('1.1 Objectives'),
      bullet('Implement the SLR(1) parsing algorithm from scratch'),
      bullet('Compute FIRST and FOLLOW sets for any context-free grammar'),
      bullet('Build the LR(0) canonical collection of item sets'),
      bullet('Construct the SLR(1) ACTION/GOTO parse table'),
      bullet('Parse input strings and produce step-by-step parse traces'),
      bullet('Detect shift-reduce and reduce-reduce conflicts'),
      bullet('Provide an interactive web UI for demonstration'),

      // ── 2. BACKGROUND ──
      pageBreak(),
      h1('2. Theoretical Background'),

      h2('2.1 Context-Free Grammars'),
      para('A Context-Free Grammar (CFG) is defined as a 4-tuple G = (V, Σ, R, S) where:'),
      bullet('V is a finite set of non-terminal symbols'),
      bullet('Σ is a finite set of terminal symbols (disjoint from V)'),
      bullet('R is a finite set of production rules of the form A → α, where A ∈ V and α ∈ (V ∪ Σ)*'),
      bullet('S ∈ V is the start symbol'),
      para('For SLR(1) parsing to work, the grammar must be unambiguous and free of the kinds of conflicts that SLR(1) cannot resolve.'),

      h2('2.2 Grammar Augmentation'),
      para('Before building the LR automaton, the grammar is augmented by adding a new start production S\' → S, where S is the original start symbol. This ensures the parser has a single accept action when it reduces to S\'.'),

      h2('2.3 FIRST Sets'),
      para('FIRST(α) is the set of terminals that can appear at the beginning of any string derived from α. Rules for computing FIRST:'),
      bullet('If α = ε, then FIRST(α) = {ε}'),
      bullet('If α starts with a terminal a, then a ∈ FIRST(α)'),
      bullet('If α starts with a non-terminal A, then FIRST(A) ⊆ FIRST(α); if ε ∈ FIRST(A), also look at the rest of α'),

      h2('2.4 FOLLOW Sets'),
      para('FOLLOW(A) is the set of terminals that can appear immediately to the right of A in any sentential form. Rules:'),
      bullet('$ ∈ FOLLOW(S\') (end-of-input marker in follow of start symbol)'),
      bullet('If there is a production B → αAβ, then FIRST(β) − {ε} ⊆ FOLLOW(A)'),
      bullet('If there is a production B → αA, or B → αAβ where ε ∈ FIRST(β), then FOLLOW(B) ⊆ FOLLOW(A)'),

      h2('2.5 LR(0) Items'),
      para('An LR(0) item is a production with a dot (•) marking how far parsing has progressed. For example, if we have production E → E + T, the possible items are:'),
      bullet('E → • E + T  (we expect to see E + T)'),
      bullet('E → E • + T  (we have seen E, expecting +)'),
      bullet('E → E + • T  (we have seen E +, expecting T)'),
      bullet('E → E + T •  (complete — can reduce)'),

      h2('2.6 Closure and Goto'),
      para('CLOSURE(I): For each item [A → α • B β] in I, and each production B → γ, add [B → • γ] to I. Repeat until no new items can be added.'),
      para('GOTO(I, X): Compute the closure of the set of all items [A → αX • β] for each item [A → α • X β] in I.'),

      h2('2.7 Canonical LR(0) Collection'),
      para('The canonical collection C is constructed starting from CLOSURE({[S\' → • S]}). For each state I in C and each grammar symbol X, if GOTO(I, X) is not empty and not already in C, add it. This forms the states of the LR(0) DFA.'),

      h2('2.8 SLR(1) Parse Table Construction'),
      para('Given the canonical LR(0) collection, the SLR(1) table is built as follows:'),
      bullet('SHIFT: If GOTO(I_i, a) = I_j for terminal a, set ACTION[i, a] = shift j'),
      bullet('REDUCE: If [A → α •] is in I_i and A ≠ S\', set ACTION[i, a] = reduce (A → α) for each a ∈ FOLLOW(A)'),
      bullet('ACCEPT: If [S\' → S •] is in I_i, set ACTION[i, $] = accept'),
      bullet('GOTO: If GOTO(I_i, A) = I_j for non-terminal A, set GOTO[i, A] = j'),

      // ── 3. ALGORITHM ──
      pageBreak(),
      h1('3. Algorithm and Implementation'),

      h2('3.1 System Architecture'),
      para('The system is built with a clean separation of concerns:'),
      bullet('grammar.js — Parses grammar text, computes FIRST and FOLLOW sets'),
      bullet('lr0items.js — Builds LR(0) items, closure, goto, and the canonical collection'),
      bullet('slr1.js — Constructs the ACTION/GOTO table and runs the parse algorithm'),
      bullet('server.js — Express.js REST API exposing /api/build and /api/parse'),
      bullet('public/index.html — Interactive single-page web application'),

      h2('3.2 FIRST Set Algorithm'),
      para('The algorithm iteratively adds terminals to each non-terminal\'s FIRST set until convergence:'),
      bullet('Initialize FIRST(A) = {} for all non-terminals A'),
      bullet('For each production A → ε, add ε to FIRST(A)'),
      bullet('For each production A → X₁X₂...Xₙ, apply the standard derivation rules'),
      bullet('Repeat until no set changes (fixed-point iteration)'),

      h2('3.3 FOLLOW Set Algorithm'),
      para('Similarly, FOLLOW sets are computed iteratively:'),
      bullet('Initialize FOLLOW(S\') = {$}; FOLLOW(A) = {} for all other non-terminals'),
      bullet('For each production B → αAβ: add FIRST(β) − {ε} to FOLLOW(A)'),
      bullet('For each production B → αA or when ε ∈ FIRST(β): add FOLLOW(B) to FOLLOW(A)'),
      bullet('Repeat until convergence'),

      h2('3.4 Parse Algorithm (Stack-Based)'),
      para('The SLR(1) parsing algorithm uses two stacks — a state stack and a symbol stack — plus an input buffer. At each step:'),
      bullet('Let s = top of state stack, a = current input token'),
      bullet('If ACTION[s, a] = shift t: push a onto symbol stack, push t onto state stack, advance input'),
      bullet('If ACTION[s, a] = reduce (A → β): pop |β| symbols from both stacks; let s\' = new top; push A; push GOTO[s\', A]'),
      bullet('If ACTION[s, a] = accept: parsing succeeds'),
      bullet('Otherwise: syntax error'),

      // ── 4. EXAMPLE ──
      pageBreak(),
      h1('4. Worked Example'),

      h2('4.1 Grammar'),
      para('Consider the classic expression grammar:'),
      bullet('E → E + T | T'),
      bullet('T → T * F | F'),
      bullet('F → ( E ) | id'),

      h2('4.2 Augmented Grammar'),
      para('After augmentation:'),
      bullet('0: E\' → E'),
      bullet('1: E  → E + T'),
      bullet('2: E  → T'),
      bullet('3: T  → T * F'),
      bullet('4: T  → F'),
      bullet('5: F  → ( E )'),
      bullet('6: F  → id'),

      h2('4.3 FIRST Sets'),
      new Table({
        width: { size: 9360, type: WidthType.DXA }, columnWidths: [2340, 7020],
        rows: [
          new TableRow({ children: [cell('Non-Terminal', true, 2340), cell('FIRST Set', true, 7020)] }),
          new TableRow({ children: [cell('E', false, 2340), cell('{ (, id }', false, 7020)] }),
          new TableRow({ children: [cell('T', false, 2340), cell('{ (, id }', false, 7020)] }),
          new TableRow({ children: [cell('F', false, 2340), cell('{ (, id }', false, 7020)] }),
        ]
      }),

      new Paragraph({ spacing: { before: 120, after: 120 }, children: [new TextRun('')] }),

      h2('4.4 FOLLOW Sets'),
      new Table({
        width: { size: 9360, type: WidthType.DXA }, columnWidths: [2340, 7020],
        rows: [
          new TableRow({ children: [cell('Non-Terminal', true, 2340), cell('FOLLOW Set', true, 7020)] }),
          new TableRow({ children: [cell('E', false, 2340), cell('{ $, +, ) }', false, 7020)] }),
          new TableRow({ children: [cell('T', false, 2340), cell('{ $, +, *, ) }', false, 7020)] }),
          new TableRow({ children: [cell('F', false, 2340), cell('{ $, +, *, ) }', false, 7020)] }),
        ]
      }),

      new Paragraph({ spacing: { before: 120, after: 240 }, children: [new TextRun('')] }),

      h2('4.5 Parsing "id + id * id"'),
      para('Below is the step-by-step parse trace for the input "id + id * id":'),

      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [600, 2200, 2800, 3760],
        rows: [
          new TableRow({ children: [
            cell('#', true, 600), cell('Stack', true, 2200),
            cell('Input', true, 2800), cell('Action', true, 3760)
          ]}),
          ...([
            ['1', '0', 'id + id * id $', 'Shift id, go to state 5'],
            ['2', '0 5', '+ id * id $', 'Reduce F → id'],
            ['3', '0 3', '+ id * id $', 'Reduce T → F'],
            ['4', '0 2', '+ id * id $', 'Reduce E → T'],
            ['5', '0 1', '+ id * id $', 'Shift +, go to state 6'],
            ['6', '0 1 6', 'id * id $', 'Shift id, go to state 5'],
            ['7', '0 1 6 5', '* id $', 'Reduce F → id'],
            ['8', '0 1 6 3', '* id $', 'Reduce T → F'],
            ['9', '0 1 6 9', '* id $', 'Shift *, go to state 7'],
            ['10', '0 1 6 9 7', 'id $', 'Shift id, go to state 5'],
            ['11', '0 1 6 9 7 5', '$', 'Reduce F → id'],
            ['12', '0 1 6 9 7 10', '$', 'Reduce T → T * F'],
            ['13', '0 1 6 3', '$', 'Reduce E → E + T'],
            ['14', '0 1', '$', 'ACCEPT'],
          ].map(([step, stack, input, action]) =>
            new TableRow({ children: [
              cell(step, false, 600), cell(stack, false, 2200),
              cell(input, false, 2800), cell(action, false, 3760)
            ]})
          ))
        ]
      }),

      // ── 5. CONFLICTS ──
      pageBreak(),
      h1('5. SLR(1) Conflicts'),

      h2('5.1 Shift-Reduce Conflict'),
      para('A shift-reduce conflict occurs when in some state, for some terminal a, there is both a possible shift action and a reduce action. SLR(1) uses FOLLOW sets to restrict reduces, resolving many conflicts that LR(0) cannot.'),
      para('Example — the dangling else problem:'),
      bullet('S → if E then S | if E then S else S | other'),
      para('State containing [S → if E then S •] and [S → if E then S • else S] creates a shift-reduce conflict on "else". This grammar is not SLR(1).'),

      h2('5.2 Reduce-Reduce Conflict'),
      para('A reduce-reduce conflict occurs when two different reductions are possible in the same state for the same lookahead. This usually indicates an ambiguous or poorly designed grammar.'),

      h2('5.3 When a Grammar is SLR(1)'),
      para('A grammar is SLR(1) if and only if:'),
      bullet('For each state I and each terminal a: at most one action is defined in ACTION[I, a]'),
      bullet('No state has both a shift and a reduce entry for the same terminal'),
      bullet('No state has two reduce entries for the same terminal'),

      // ── 6. COMPARISON ──
      pageBreak(),
      h1('6. Comparison of Parsing Techniques'),

      new Table({
        width: { size: 9360, type: WidthType.DXA },
        columnWidths: [1560, 1560, 1560, 1560, 1560, 1560],
        rows: [
          new TableRow({ children: [
            cell('Feature', true, 1560), cell('LL(1)', true, 1560), cell('LR(0)', true, 1560),
            cell('SLR(1)', true, 1560), cell('CLR(1)', true, 1560), cell('LALR(1)', true, 1560)
          ]}),
          new TableRow({ children: [
            cell('Direction', false, 1560), cell('Top-Down', false, 1560), cell('Bottom-Up', false, 1560),
            cell('Bottom-Up', false, 1560), cell('Bottom-Up', false, 1560), cell('Bottom-Up', false, 1560)
          ]}),
          new TableRow({ children: [
            cell('Lookahead', false, 1560), cell('1', false, 1560), cell('0', false, 1560),
            cell('1 (FOLLOW)', false, 1560), cell('1 (exact)', false, 1560), cell('1 (merged)', false, 1560)
          ]}),
          new TableRow({ children: [
            cell('Power', false, 1560), cell('Weakest', false, 1560), cell('Weak', false, 1560),
            cell('Moderate', false, 1560), cell('Strongest', false, 1560), cell('Strong', false, 1560)
          ]}),
          new TableRow({ children: [
            cell('Table Size', false, 1560), cell('Small', false, 1560), cell('Small', false, 1560),
            cell('Small', false, 1560), cell('Larger', false, 1560), cell('Small', false, 1560)
          ]}),
          new TableRow({ children: [
            cell('Conflicts', false, 1560), cell('First/Follow', false, 1560), cell('Many', false, 1560),
            cell('Fewer', false, 1560), cell('Fewest', false, 1560), cell('Few', false, 1560)
          ]}),
          new TableRow({ children: [
            cell('Used In', false, 1560), cell('Hand parsers', false, 1560), cell('Rarely', false, 1560),
            cell('Teaching', false, 1560), cell('Rarely', false, 1560), cell('yacc, bison', false, 1560)
          ]}),
        ]
      }),

      new Paragraph({ spacing: { before: 240, after: 0 }, children: [new TextRun('')] }),

      h2('6.1 Why SLR(1) over LR(0)?'),
      para('LR(0) triggers a reduce action for any terminal in FOLLOW, causing many conflicts. SLR(1) restricts reduces to only those terminals actually in FOLLOW(A), resolving most simple conflicts with no increase in the number of states.'),

      h2('6.2 Why CLR(1)/LALR(1) over SLR(1)?'),
      para('SLR(1) uses global FOLLOW sets, which can be overly conservative — it may flag a conflict that does not actually exist in context. CLR(1) computes precise lookahead sets per item (more states), and LALR(1) merges CLR(1) states to keep the table compact while retaining most precision.'),

      // ── 7. DEPLOYMENT ──
      pageBreak(),
      h1('7. Deployment Instructions'),

      h2('7.1 Prerequisites'),
      bullet('Node.js v18 or higher (https://nodejs.org)'),
      bullet('npm (comes with Node.js)'),
      bullet('A terminal / command prompt'),

      h2('7.2 Local Deployment'),
      para('Step 1 — Open a terminal and navigate to the project folder:'),
      para('    cd slr1-parser', { font: 'Courier New', size: 20 }),
      para('Step 2 — Install dependencies:'),
      para('    npm install', { font: 'Courier New', size: 20 }),
      para('Step 3 — Start the server:'),
      para('    npm start', { font: 'Courier New', size: 20 }),
      para('Step 4 — Open your browser and visit:'),
      para('    http://localhost:3000', { font: 'Courier New', size: 20, color: '1F4E79' }),

      h2('7.3 Static Deployment (No Server Required)'),
      para('The web application is entirely self-contained in public/index.html. You can open it directly in any modern browser by double-clicking the file — no server or internet connection needed. This is the simplest way to run and demo the project.'),

      h2('7.4 Cloud Deployment (Render.com — Free)'),
      bullet('Create a free account at https://render.com'),
      bullet('Click "New" → "Web Service"'),
      bullet('Connect your GitHub repository (push the project to GitHub first)'),
      bullet('Set Build Command: npm install'),
      bullet('Set Start Command: npm start'),
      bullet('Set Environment: Node'),
      bullet('Click "Create Web Service" — your parser is live on the internet!'),

      h2('7.5 Cloud Deployment (Railway.app — Free)'),
      bullet('Visit https://railway.app and sign in with GitHub'),
      bullet('Click "New Project" → "Deploy from GitHub repo"'),
      bullet('Select your repository — Railway auto-detects Node.js'),
      bullet('Railway sets PORT automatically via process.env.PORT (already handled in server.js)'),
      bullet('Your app deploys instantly with a public URL'),

      // ── 8. CONCLUSION ──
      pageBreak(),
      h1('8. Conclusion'),
      para('This project successfully implements a complete SLR(1) parser with an interactive web interface. The implementation covers all core concepts required for bottom-up parsing: grammar augmentation, FIRST/FOLLOW set computation, LR(0) canonical collection construction, and SLR(1) table building.'),
      para('The interactive tool allows users to input any context-free grammar, inspect the generated parse states and tables, and trace the parsing of any input string step-by-step — making it an effective educational resource for compiler construction.'),
      para('SLR(1) strikes an excellent balance between power and simplicity: it handles a wide class of grammars used in practice while remaining straightforward to implement and understand. It forms the conceptual foundation for the more powerful LALR(1) technique used in production parser generators like yacc and GNU Bison.'),

      h2('8.1 Future Enhancements'),
      bullet('Add LL(1), LR(0), CLR(1), and LALR(1) parsers for full comparison'),
      bullet('Implement parse tree visualization'),
      bullet('Add error recovery mechanisms'),
      bullet('Support for more complex grammar features (operator precedence)'),
      bullet('Export parse tables to CSV/PDF'),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  const outPath = path.join(__dirname, 'SLR1_Parser_Report.docx');
  fs.writeFileSync(outPath, buffer);
  console.log('Report generated:', outPath);
});
