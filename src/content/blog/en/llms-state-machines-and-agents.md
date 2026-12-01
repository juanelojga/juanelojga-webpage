---
title: 'LLMs, State Machines, and Agents: Let the Model Choose the Edge'
date: 2026-12-01
summary: >-
  An LLM is not an agent, and the agents that hold up in production are state
  machines underneath. A side-by-side look at LLMs, state machines, and agents,
  and why the model should choose the edge, not invent the edges.
category: ai
tags:
  - ai agents
  - state machines
  - langgraph
  - architecture
language: en
draft: false
readingTime: 6
faq: []
sources: []
---
An LLM is not an agent. And the agents that hold up in production are usually state machines underneath, with the model making decisions at a few chosen points.

I'm reading [AI Agents: The Definitive Guide](https://www.oreilly.com/library/view/ai-agents-the/0642572247775/ch01.html) by Nicole Koenigstein (O'Reilly, 2026). I expected Chapter 1 to open with prompts, tools, or a ReAct loop. It opens with finite state machines.

That surprised me at first. Then it made total sense. This post is my attempt to lay out the three ideas side by side: what each one is, where each one breaks, and why the useful systems mix them.

## The LLM: a brilliant function with no memory

On its own, an LLM is a function. Text goes in, text comes out. It holds no state between calls unless you send the history back every time.

That makes it great at language and reasoning, and useless at acting on the world. It can't call your API, check whether its SQL ran, or notice that its answer was wrong. As Koenigstein puts it, a standalone LLM is limited to its own output.

Every "stateful" chat you've used is really your application keeping the state and replaying it to the model.

## State machines: boring, predictable, and rigid

A finite state machine (FSM) has a fixed set of states and explicit transitions between them. Given the current state and an input, you always know the next state. Every path is written down by a developer.

That is why FSMs show up everywhere reliability matters: checkout flows, order processing, telephony IVRs, protocol handlers. You can draw them, test every transition, and explain them to a non-engineer.

The cost is rigidity. Every new situation needs a new state and new transitions, and the transitions multiply fast. Game developers hit this wall years ago: flat FSMs for NPC behavior [scaled poorly and were hard to extend](https://arxiv.org/pdf/2005.05842).

The fix was the **hierarchical state machine** (HSM), also known as statecharts. A state can contain substates, so "In combat" can hold "Attack", "Take cover", and "Reload" without every substate wiring itself to the rest of the world. That nesting is the second half of Koenigstein's chapter, and it matters for agents more than it first seems.

## Agents: an LLM inside a loop

Koenigstein's definition is the cleanest I've seen: an agent is a large language model embedded in a loop of reasoning, acting, and feedback.

1. **Reason**: the model looks at the goal and the current state, and decides what is missing or what comes next.
1. **Act**: it calls a tool. Search, a database query, running code, an API.
1. **Observe**: the tool result goes back into the state.
1. **Repeat** until the model decides it's done.

This is how a good engineer works too. Plan, try something, read the failing test, adjust.

The power is flexibility. The agent handles inputs nobody planned for, because nobody had to write the path in advance. The risk is the same thing. With no fixed path, an agent can loop, pick the wrong tool, or spend thousands of tokens circling a problem a five-line `if` would have solved.

## Side by side

The three differ mostly in one question: who decides the next step?

{% table %}
- 
- LLM
- State machine
- Agent
---
- Holds state
- No, you replay it
- Yes, one explicit current state
- Yes, carried through the loop
---
- Who picks the next step
- There is no next step
- The developer, in code
- The model, at runtime
---
- Acts on the world
- No
- Yes, through fixed actions
- Yes, through tools it chooses
---
- Strength
- Language and reasoning
- Predictable and testable
- Handles inputs nobody planned for
---
- Typical failure
- Confident wrong answers
- Too rigid, transitions explode
- Loops, wrong tools, token burn
---
- Easy to debug
- Medium
- High
- Low
{% /table %}

## Where they meet

The interesting part is that these aren't three competing options. The best agent tooling is quietly converging on state machines with an LLM inside.

**LangGraph said it out loud from day one.** In the [launch post](https://blog.langchain.com/langgraph), the LangChain team wrote that they internally call these controlled flows "state machines", and that LangGraph is a way to define them as graphs. A typed state object flows through the graph. [Nodes do the work, edges decide what happens next](https://docs.langchain.com/oss/python/langgraph/graph-api/index.html), and a node can hold an LLM call or plain code. A conditional edge is where the model gets a vote.

**StateFlow tested it.** The [StateFlow paper](https://arxiv.org/abs/2403.11322) (COLM 2024) models LLM task-solving as a state machine. It separates *process grounding*, the states and transitions, from *sub-task solving*, the actions inside each state. Transitions are decided by rules or by the LLM. On the InterCode SQL and Bash benchmarks it beat a free-running ReAct loop on success rate while costing several times less.

**Anthropic draws the same line.** Its guide [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) separates *workflows*, where LLMs and tools follow predefined code paths, from *agents*, where the model directs its own process. Its advice: start with the simplest thing that works, and only add autonomy when the task needs it.

**Game AI walked this road first.** NPC logic moved from flat FSMs to hierarchical FSMs and behavior trees because complexity kept growing. Agent graphs are hitting the same wall now: subgraphs in LangGraph are, in practice, hierarchical states.

## My take: let the model choose the edge

Here's the rule I'm taking from all this:

> Let the model choose the edge. Don't let it invent the edges.

The state machine owns the shape of the process: which steps exist, what order is allowed, where a human approves, where it ends. The LLM owns the judgment calls inside that shape: which branch fits this input, what to put in the query, whether the result is good enough.

Picture a support flow: *Receive request* → *Model picks a route* → one of *Answer from docs*, *Issue refund*, or *Escalate to human* → *Send reply*. Every box and arrow exists before the model runs. The LLM's only job is to pick one of three edges that are already there.

In practice that turns into a few design rules:

1. **Draw the states before you write a prompt.** If you can't name the steps, the model can't follow them either.
1. **Make every LLM decision a choice from a closed set.** "Route to `refund`, `escalate`, or `answer`" is testable. "Decide what to do" is not.
1. **Keep deterministic work in plain code.** Validation, formatting, auth checks, and retries don't need a model.
1. **Put a ceiling on every loop.** A max iteration count is a transition too: to a fallback or to a human.
1. **Nest when it grows.** When one graph gets crowded, turn a cluster of states into a subgraph. That's the statecharts lesson from 1987, still true.
1. **Earn autonomy.** Start as a workflow. Hand the model a wider choice only where the data shows rigid routing is failing.

## Closing

LLMs reason. State machines control. Agents work when you give them both.

The question worth asking about any AI system isn't "is it an agent?" It's "where does the model decide, and where does the code?" If you can answer that clearly, you can test it, debug it, and explain it to whoever pays for the tokens.

I'm only one chapter into the book. I'll write up more as I go.

## Sources

- Nicole Koenigstein, [AI Agents: The Definitive Guide, Chapter 1](https://www.oreilly.com/library/view/ai-agents-the/0642572247775/ch01.html), O'Reilly, 2026
- LangChain, [LangGraph launch post](https://blog.langchain.com/langgraph)
- LangChain, [LangGraph Graph API docs](https://docs.langchain.com/oss/python/langgraph/graph-api/index.html)
- Wu et al., [StateFlow: Enhancing LLM Task-Solving through State-Driven Workflows](https://arxiv.org/abs/2403.11322), COLM 2024
- Anthropic, [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- Iovino et al., [A Survey of Behavior Trees in Robotics and AI](https://arxiv.org/pdf/2005.05842)
- Colledanchise and Ögren, [Behavior Trees in Robotics and AI: An Introduction](https://arxiv.org/pdf/1709.00084)
