// server.js - Express server for SLR(1) Parser
const express = require('express');
const path = require('path');
const { SLR1Parser } = require('./src/slr1');

const app = express();
const PORT = process.env.PORT || 3000;

// Better production setup
app.set('trust proxy', 1);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API: Build parser and return all tables
app.post('/api/build', (req, res) => {
  try {
    const { grammar } = req.body;

    if (!grammar) {
      return res.status(400).json({ error: 'Grammar is required' });
    }

    const parser = new SLR1Parser(grammar);

    res.json({
      success: true,
      states: parser.getStatesData(),
      parseTable: parser.getParseTableData(),
      sets: parser.getSetsData(),
      productions: parser.getProductions(),
      conflicts: parser.conflicts,
      stateCount: parser.automaton.states.length,
    });

  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// API: Parse input string
app.post('/api/parse', (req, res) => {
  try {
    const { grammar, input } = req.body;

    if (!grammar || input === undefined) {
      return res.status(400).json({ error: 'grammar and input are required' });
    }

    const parser = new SLR1Parser(grammar);
    const result = parser.parse(input);

    res.json({
      success: true,
      ...result
    });

  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Render-safe listen
app.listen(PORT, '0.0.0.0', () => {
  console.log(`SLR(1) Parser running on port ${PORT}`);
});
