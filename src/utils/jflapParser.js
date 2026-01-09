
import { xml2js } from 'xml-js';

export function parseJFLAP(xmlContent) {
  try {
    const result = xml2js(xmlContent, { compact: true, ignoreComment: true });
    
    // Safety checks
    if (!result.structure || !result.structure.automaton) {
      throw new Error("Invalid JFLAP file: Missing structure or automaton tag");
    }

    const automaton = result.structure.automaton;
    
    // Parse States
    // xml-js returns an array if multiple, object if single. standardized to array.
    const rawStates = Array.isArray(automaton.state) 
      ? automaton.state 
      : (automaton.state ? [automaton.state] : []);
      
    const states = rawStates.map(s => {
      const id = s._attributes.id;
      const name = s._attributes.name;
      const x = parseFloat(s.x?._text || 0);
      const y = parseFloat(s.y?._text || 0);
      const isInitial = s.initial !== undefined;
      const isFinal = s.final !== undefined;
      const label = s.label?._text || null;
      
      return { id, name, x, y, isInitial, isFinal, label };
    });

    // Parse Transitions
    const rawTransitions = Array.isArray(automaton.transition)
      ? automaton.transition
      : (automaton.transition ? [automaton.transition] : []);

    const transitions = rawTransitions.map(t => {
      const from = t.from._text;
      const to = t.to._text;
      const read = t.read._text === undefined ? "" : t.read._text; // Empty string for lambda/epsilon if needed, though JFLAP usually has empty tag for epsilon
      
      return { from, to, read };
    });

    return { states, transitions, meta: { type: result.structure.type?._text || 'fa' } };
    
  } catch (e) {
    console.error("Parsing error", e);
    throw e;
  }
}

/**
 * Validates a string against the DFA/NFA.
 * Returns { valid: boolean, trace: Array<StateID> }
 * NOTE: This is a simple BFS/DFS simulation (supports NFA).
 */
export function simulateAutomaton(graph, inputString) {
  // graph = { states, transitions }
  // inputString = "abc..."
  
  const startState = graph.states.find(s => s.isInitial);
  if (!startState) return { accepted: false, trace: [] };

  // Queue for NFA simulation: { stateId, inputIndex, path }
  const queue = [{ stateId: startState.id, index: 0, path: [startState] }];
  const visited = new Set(); // To avoid cycles in lambda transitions (if we implement lambda)
  
  // For basic JFLAP files (Password/Mail), we assume regular transitions.
  // We need to find all possible paths.
  // Optimization: If we just need 'isAccepted', we can do partial search.
  // But user might want explanation. Let's find *one* accepting path or all.
  
  // Let's implement a BFS to find *the shortest accepting path*.
  
  let acceptedPath = null;
  
  // We need to handle Lambda (Espilon) transitions? JFLAP uses <read/> (empty) for lambda.
  // My parser sets read to "" if empty? Yes.
  
  // Let's use a loop.
  // Careful with infinite loops on e-transitions.
  
  const queueItems = [{ stateId: startState.id, index: 0, history: [ { state: startState, remaining: inputString } ] }];
  // Visited state check: (stateId, index) pair.
  const visitedStateIndex = new Set();
  
  while (queueItems.length > 0) {
    const { stateId, index, history } = queueItems.shift();
    
    // Check if we are done with input
    // Note: With lambda transitions, we can continue even if index == inputString.length
    
    const isEnd = index === inputString.length;
    
    // Valid check: If isEnd and this state is Final
    const currentStateObj = graph.states.find(s => s.id === stateId);
    if (isEnd && currentStateObj?.isFinal) {
      return { accepted: true, trace: history };
    }
    
    const visitKey = `${stateId}:${index}`;
    if (visitedStateIndex.has(visitKey)) continue;
    visitedStateIndex.add(visitKey);
    
    // Find possible transitions
    const validTransitions = graph.transitions.filter(t => t.from === stateId);
    
    for (const t of validTransitions) {
      // 1. Literal match
      if (!isEnd && t.read === inputString[index]) {
         const nextStateObj = graph.states.find(s => s.id === t.to);
         queueItems.push({
           stateId: t.to,
           index: index + 1,
           history: [...history, { state: nextStateObj, read: t.read, remaining: inputString.slice(index + 1) }]
         });
      }
      
      // 2. Epsilon (Lambda) match
      if (t.read === "") {
        const nextStateObj = graph.states.find(s => s.id === t.to);
        queueItems.push({
          stateId: t.to,
          index: index, // Index doesn't move
          history: [...history, { state: nextStateObj, read: "ε", remaining: inputString.slice(index) }]
        });
      }
    }
  }
  
  return { accepted: false, trace: [] };
}
