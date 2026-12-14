import { PublicQuizTopic } from '@/types/public-quiz';

export const topic1AiFoundationsSearch: PublicQuizTopic = {
  id: 'ai-foundations-search',
  title: 'AI Foundations & Search Algorithms',
  shortTitle: 'AI & Search',
  description:
    'Turing Test, Chinese Room, ANI/AGI/ASI, state-space six-tuples, BFS, DFS, Uniform Cost Search (Dijkstra), Greedy Best-First, and A* search traces.',
  icon: 'BookOpen',
  accent: 'gold',
  questions: [
    {
      id: 'g307-t1-q1',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'In the **Turing Test** protocol designed by Alan Turing, how does the human interrogator interact with the two unseen entities?',
      options: [
        { id: 'a', text: 'Through live voice calls across an acoustic barrier' },
        { id: 'b', text: 'Through text terminals without seeing either entity' },
        { id: 'c', text: 'Through video feeds with masked facial expressions' },
        { id: 'd', text: 'Through written questionnaires graded after one week' },
      ],
      correctAnswer: 'b',
      explanation:
        'In the Turing Test protocol, a human interrogator communicates via **text terminals** with two unseen entities (a human subject and a computer program). If the interrogator cannot reliably distinguish the machine from the human, the machine passes.',
    },
    {
      id: 'g307-t1-q2',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'What philosophical criticism is raised against the **Turing Test** as a criterion for genuine intelligence?',
      options: [
        { id: 'a', text: 'Text terminals prevent machines from using stored memory' },
        { id: 'b', text: 'External behavioural imitation may not imply real understanding' },
        { id: 'c', text: 'Human interrogators always prefer deterministic computer output' },
        { id: 'd', text: 'Natural language syntax cannot be processed by digital computers' },
      ],
      correctAnswer: 'b',
      explanation:
        'Philosophers question whether **behavioural indistinguishability** (external imitation) implies genuine intelligence, consciousness, or semantic understanding.',
    },
    {
      id: 'g307-t1-q3',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Who formulated the **Chinese Room Thought Experiment** in 1980, and what premise was it designed to challenge?',
      options: [
        { id: 'a', text: 'Alan Turing; to challenge symbolic logic theorem provers' },
        { id: 'b', text: 'Edsger Dijkstra; to challenge uninformed graph traversal' },
        { id: 'c', text: 'John Searle; to challenge the premise of Strong AI' },
        { id: 'd', text: 'Claude Shannon; to challenge statistical pattern recognition' },
      ],
      correctAnswer: 'c',
      explanation:
        'In 1980, philosopher **John Searle** proposed the Chinese Room Thought Experiment specifically to challenge **Strong AI**—the claim that running an appropriately programmed computer literally produces understanding and mind.',
    },
    {
      id: 'g307-t1-q4',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'In Searle’s **Chinese Room Experiment**, what conclusion follows from the English speaker producing valid Chinese replies using English instruction cards?',
      options: [
        { id: 'a', text: 'Symbol manipulation alone guarantees subjective consciousness' },
        { id: 'b', text: 'Intelligent-looking execution does not necessarily yield understanding' },
        { id: 'c', text: 'Instruction lookup tables cannot pass behavioural language tests' },
        { id: 'd', text: 'Fluency in English automatically confers semantic knowledge of Chinese' },
      ],
      correctAnswer: 'b',
      explanation:
        'The person inside the room manipulates Chinese symbols purely by following English rules without knowing Chinese. Searle concludes that running a program that behaves intelligently does **not** necessarily produce understanding, consciousness, or real intelligence.',
    },
    {
      id: 'g307-t1-q5',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Based on capability, what are the **three categories** of Artificial Intelligence?',
      options: [
        { id: 'a', text: 'Supervised, Unsupervised, and Reinforcement Learning Models' },
        { id: 'b', text: 'Weak Logic, Fuzzy Logic, and Quantum Computing Intelligence' },
        { id: 'c', text: 'Narrow (ANI), General (AGI), and Super (ASI) Intelligence' },
        { id: 'd', text: 'Reactive Machines, Limited Memory, and Symbolic Intelligence' },
      ],
      correctAnswer: 'c',
      explanation:
        'By capability, AI is classified into **Artificial Narrow Intelligence (ANI)**, **Artificial General Intelligence (AGI)**, and **Artificial Super Intelligence (ASI)**.',
    },
    {
      id: 'g307-t1-q6',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Which statement accurately characterizes **Artificial Narrow Intelligence (ANI)**?',
      options: [
        { id: 'a', text: 'It excels at a single task but lacks versatility and self-awareness' },
        { id: 'b', text: 'It transfers reasoning seamlessly across unrelated creative domains' },
        { id: 'c', text: 'It surpasses collective human cognition in scientific discovery' },
        { id: 'd', text: 'It operates without task-specific training data or domain limits' },
      ],
      correctAnswer: 'a',
      explanation:
        'ANI is the most common form of AI: it has a narrow focus, is not easily adaptable outside its domain, relies on task-specific training, and has **no consciousness or self-awareness**.',
    },
    {
      id: 'g307-t1-q7',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Which capability distinguishes **Artificial General Intelligence (AGI)** from Artificial Narrow Intelligence (ANI)?',
      options: [
        { id: 'a', text: 'Higher execution speed on a single fixed classification task' },
        { id: 'b', text: 'Human-like versatility to learn, reason, and adapt across domains' },
        { id: 'c', text: 'Strict reliance on pre-programmed rule lookup tables only' },
        { id: 'd', text: 'Complete elimination of training data during problem solving' },
      ],
      correctAnswer: 'b',
      explanation:
        'AGI aims to replicate humans’ broad, flexible cognition—vast intelligence across domains, learning and adaptation to unanticipated circumstances, complex reasoning, context-aware NLP, and originality.',
    },
    {
      id: 'g307-t1-q8',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Which attribute is specifically associated with **Artificial Super Intelligence (ASI)** rather than ANI or AGI?',
      options: [
        { id: 'a', text: 'Performing one specialized task using labeled training datasets' },
        { id: 'b', text: 'Matching average human reasoning across everyday language tasks' },
        { id: 'c', text: 'Surpassing collective human cognitive abilities with high autonomy' },
        { id: 'd', text: 'Requiring continuous human supervision for every logical step' },
      ],
      correctAnswer: 'c',
      explanation:
        'ASI refers to self-aware artificial entities whose intelligence surpasses the **collective cognitive capabilities of all humans**, featuring rapid learning, infinite adaptability, high-level autonomy, and superhuman creativity.',
    },
    {
      id: 'g307-t1-q9',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'In the formal state-space six-tuple $\\mathcal{S} = \\langle S, s_0, A(s), T(s,a), G, c(s,a,s\') \\rangle$, what does $T(s,a)$ represent?',
      options: [
        { id: 'a', text: 'The non-negative scalar energy cost of taking action $a$' },
        { id: 'b', text: 'The deterministic outcome state $s\'$ produced by action $a$ in state $s$' },
        { id: 'c', text: 'The Boolean termination test checking whether $s$ is a goal' },
        { id: 'd', text: 'The collection of all permissible actions executable at state $s$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$T(s, a)$ is the **Transition Model** (state-transition function) that maps a state $s$ and an executable action $a \\in A(s)$ to the resulting outcome state $s\' = T(s, a)$.',
    },
    {
      id: 'g307-t1-q10',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'In the state-space six-tuple $\\mathcal{S} = \\langle S, s_0, A(s), T(s,a), G, c(s,a,s\') \\rangle$, what constraint applies to the step-cost function $c(s,a,s\')$?',
      options: [
        { id: 'a', text: 'It must be a binary value restricted strictly to $\\{0, 1\\}$' },
        { id: 'b', text: 'It must assign a non-negative real scalar cost to each transition' },
        { id: 'c', text: 'It must equal the depth $d(n)$ of the resulting search node' },
        { id: 'd', text: 'It must decrease monotonically as the path approaches the goal' },
      ],
      correctAnswer: 'b',
      explanation:
        'The step-cost function $c(s, a, s\')$ assigns a **non-negative real scalar cost** to executing action $a$ to transition from $s$ to $s\'$ (e.g., energy in kJ, latency in ms, or distance in km).',
    },
    {
      id: 'g307-t1-q11',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'In the AGV facility problem, transitions cost: $c(s_0,s_1)=4\\text{ kJ}$, $c(s_0,s_2)=3\\text{ kJ}$, $c(s_1,s_3)=5\\text{ kJ}$, $c(s_2,s_4)=4\\text{ kJ}$, $c(s_2,s_5)=5\\text{ kJ}$, $c(s_3,G_t)=7\\text{ kJ}$, $c(s_4,G_t)=5\\text{ kJ}$, and $c(s_5,G_t)=3\\text{ kJ}$. What are the cumulative costs of $p_1: s_0\\to s_1\\to s_3\\to G_t$, $p_2: s_0\\to s_2\\to s_4\\to G_t$, and $p_3: s_0\\to s_2\\to s_5\\to G_t$?',
      options: [
        { id: 'a', text: '$C(p_1)=16\\text{ kJ},\\; C(p_2)=12\\text{ kJ},\\; C(p_3)=11\\text{ kJ}$' },
        { id: 'b', text: '$C(p_1)=15\\text{ kJ},\\; C(p_2)=11\\text{ kJ},\\; C(p_3)=12\\text{ kJ}$' },
        { id: 'c', text: '$C(p_1)=16\\text{ kJ},\\; C(p_2)=13\\text{ kJ},\\; C(p_3)=10\\text{ kJ}$' },
        { id: 'd', text: '$C(p_1)=14\\text{ kJ},\\; C(p_2)=12\\text{ kJ},\\; C(p_3)=11\\text{ kJ}$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Summing step costs along each trajectory: $C(p_1) = 4 + 5 + 7 = 16\\text{ kJ}$, $C(p_2) = 3 + 4 + 5 = 12\\text{ kJ}$, and $C(p_3) = 3 + 5 + 3 = 11\\text{ kJ}$. Thus $p_3$ is optimal with $C^* = 11\\text{ kJ}$.',
    },
    {
      id: 'g307-t1-q12',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'Using the same AGV network where $c(s_0,s_2)=3\\text{ kJ}$, $c(s_2,s_1)=2\\text{ kJ}$, $c(s_1,s_4)=6\\text{ kJ}$, and $c(s_4,G_t)=5\\text{ kJ}$, what is the cumulative cost $C(p_4)$ of the path $p_4 = (s_0 \\to s_2 \\to s_1 \\to s_4 \\to G_t)$?',
      options: [
        { id: 'a', text: '$14\\text{ kJ}$' },
        { id: 'b', text: '$15\\text{ kJ}$' },
        { id: 'c', text: '$16\\text{ kJ}$' },
        { id: 'd', text: '$18\\text{ kJ}$' },
      ],
      correctAnswer: 'c',
      explanation:
        '$$C(p_4) = c(s_0,s_2) + c(s_2,s_1) + c(s_1,s_4) + c(s_4,G_t) = 3 + 2 + 6 + 5 = 16\\text{ kJ}$$',
    },
    {
      id: 'g307-t1-q13',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'A mobile robot evaluates three candidate paths from depot $s_0$ to station $G$: $p_1$ has step costs $(6, 4, 8)\\text{ kJ}$, $p_2$ has $(5, 7, 3)\\text{ kJ}$, and $p_3$ has $(4, 6, 4)\\text{ kJ}$. What is the optimal path cost $C^*$?',
      options: [
        { id: 'a', text: '$13\\text{ kJ}$' },
        { id: 'b', text: '$14\\text{ kJ}$' },
        { id: 'c', text: '$15\\text{ kJ}$' },
        { id: 'd', text: '$18\\text{ kJ}$' },
      ],
      correctAnswer: 'b',
      explanation:
        '$C(p_1) = 6+4+8 = 18\\text{ kJ}$, $C(p_2) = 5+7+3 = 15\\text{ kJ}$, $C(p_3) = 4+6+4 = 14\\text{ kJ}$. Therefore $C^* = \\min(18, 15, 14) = 14\\text{ kJ}$.',
    },
    {
      id: 'g307-t1-q14',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'How many reachable states exist in the classic **8-puzzle**, and why is it feasible to store explicitly in primary memory?',
      options: [
        { id: 'a', text: '$8!/2 = 20{,}160$ states; fits easily in primary memory' },
        { id: 'b', text: '$9!/2 = 181{,}440$ states; fits easily in primary memory' },
        { id: 'c', text: '$9! = 362{,}880$ states; requires distributed disk storage' },
        { id: 'd', text: '$16!/2 \\approx 1.046 \\times 10^{13}$ states; fits in RAM' },
      ],
      correctAnswer: 'b',
      explanation:
        'The 8-puzzle has 9 tile positions (8 tiles + 1 blank), and exactly half of the $9! = 362{,}880$ permutations are reachable: $9!/2 = 181{,}440$ states, which easily resides in primary memory.',
    },
    {
      id: 'g307-t1-q15',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'Approximately how many reachable states exist in the **15-puzzle**, necessitating an implicit successor-function representation?',
      options: [
        { id: 'a', text: '$15!/2 \\approx 6.54 \\times 10^{11}$ reachable states' },
        { id: 'b', text: '$16!/2 \\approx 1.046 \\times 10^{13}$ reachable states' },
        { id: 'c', text: '$16! \\approx 2.092 \\times 10^{13}$ reachable states' },
        { id: 'd', text: '$9!/2 = 1.814 \\times 10^{5}$ reachable states' },
      ],
      correctAnswer: 'b',
      explanation:
        'The 15-puzzle has 16 positions (15 tiles + 1 blank), yielding $16!/2 \\approx 1.046 \\times 10^{13}$ reachable states—far exceeding typical physical memory, so states are generated dynamically on demand.',
    },
    {
      id: 'g307-t1-q16',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Which five attributes define a **search node** $n$ in a search tree?',
      options: [
        { id: 'a', text: '$\\langle \\text{state},\\; \\text{parent},\\; \\text{action},\\; g(n),\\; d(n) \\rangle$' },
        { id: 'b', text: '$\\langle \\text{state},\\; \\text{children},\\; \\text{goal},\\; h(n),\\; b \\rangle$' },
        { id: 'c', text: '$\\langle \\text{frontier},\\; \\text{explored},\\; \\text{action},\\; f(n),\\; m \\rangle$' },
        { id: 'd', text: '$\\langle \\text{state},\\; \\text{parent},\\; \\text{heuristic},\\; C^*,\\; d(n) \\rangle$' },
      ],
      correctAnswer: 'a',
      explanation:
        'A search node is defined by the five-attribute data structure $n = \\langle \\text{state}, \\text{parent}, \\text{action}, g(n), d(n) \\rangle$, tracking state configuration, predecessor pointer, applied action, cumulative path cost $g(n)$, and tree depth $d(n)$.',
    },
    {
      id: 'g307-t1-q17',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'What is the key structural difference between **Tree Search** and **Graph Search**?',
      options: [
        { id: 'a', text: 'Tree Search uses a priority queue whereas Graph Search uses a stack' },
        { id: 'b', text: 'Graph Search maintains an Explored Set to discard duplicate visited states' },
        { id: 'c', text: 'Tree Search requires an admissible heuristic whereas Graph Search is blind' },
        { id: 'd', text: 'Graph Search expands only leaf nodes at even depths to prevent cycles' },
      ],
      correctAnswer: 'b',
      explanation:
        'Tree Search expands nodes without tracking previously visited states (risking infinite loops on cycles). Graph Search augments the Frontier (Open List) with an **Explored Set (Closed List)** to discard redundant paths to visited states.',
    },
    {
      id: 'g307-t1-q18',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Which three structural parameters characterize the performance of search algorithms?',
      options: [
        { id: 'a', text: 'Branching factor $b$, shallowest goal depth $d$, maximum depth $m$' },
        { id: 'b', text: 'Edge weight $w$, heuristic estimate $h$, total vertex count $V$' },
        { id: 'c', text: 'Frontier size $F$, explored count $E$, optimal cost $C^*$' },
        { id: 'd', text: 'Path length $k$, state cardinality $|S|$, action count $|A|$' },
      ],
      correctAnswer: 'a',
      explanation:
        'Search performance (completeness, time complexity, space complexity, optimality) is parameterized by branching factor $b$, shallowest goal depth $d$, and maximum search depth $m$.',
    },
    {
      id: 'g307-t1-q19',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Which data structure implements the **Frontier** in Breadth-First Search (BFS) versus Depth-First Search (DFS)?',
      options: [
        { id: 'a', text: 'BFS uses a LIFO stack; DFS uses a FIFO queue' },
        { id: 'b', text: 'BFS uses a FIFO queue; DFS uses a LIFO stack' },
        { id: 'c', text: 'BFS uses a min-heap; DFS uses a FIFO queue' },
        { id: 'd', text: 'BFS uses a hash table; DFS uses a min-heap' },
      ],
      correctAnswer: 'b',
      explanation:
        'BFS selects nodes via $n = \\text{Dequeue}_{\\text{FIFO}}(\\text{Frontier})$ (level by level), whereas DFS selects nodes via $n = \\text{Pop}_{\\text{LIFO}}(\\text{Frontier})$ (deepest branch first).',
    },
    {
      id: 'g307-t1-q20',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Under what condition is **Breadth-First Search (BFS)** guaranteed to be **optimal**?',
      options: [
        { id: 'a', text: 'Whenever the maximum search depth $m$ is strictly finite' },
        { id: 'b', text: 'Whenever all transition step costs are identical (uniform)' },
        { id: 'c', text: 'Whenever the heuristic function $h(n)$ never overestimates cost' },
        { id: 'd', text: 'Whenever the state graph contains no dead-end leaf nodes' },
      ],
      correctAnswer: 'b',
      explanation:
        'BFS discovers the shallowest goal first; therefore it is optimal if and only if **all step costs are identical** (uniform step cost), so minimum depth equals minimum cost.',
    },
    {
      id: 'g307-t1-q21',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'A uniform search tree has branching factor $b = 3$ and shallowest goal depth $d = 4$. Using $N_{\\text{BFS}}(b,d) = \\dfrac{b^{d+1}-1}{b-1}$, how many total nodes are generated up to depth $d$?',
      options: [
        { id: 'a', text: '$81$ nodes' },
        { id: 'b', text: '$120$ nodes' },
        { id: 'c', text: '$121$ nodes' },
        { id: 'd', text: '$242$ nodes' },
      ],
      correctAnswer: 'c',
      explanation:
        '$$N_{\\text{BFS}}(3, 4) = \\frac{3^{4+1} - 1}{3 - 1} = \\frac{3^5 - 1}{2} = \\frac{243 - 1}{2} = 121\\text{ nodes}$$',
    },
    {
      id: 'g307-t1-q22',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'For a binary search tree ($b = 2$) with shallowest goal at depth $d = 5$, what is the total number of nodes generated by BFS up to depth $5$?',
      options: [
        { id: 'a', text: '$31$ nodes' },
        { id: 'b', text: '$32$ nodes' },
        { id: 'c', text: '$63$ nodes' },
        { id: 'd', text: '$64$ nodes' },
      ],
      correctAnswer: 'c',
      explanation:
        '$$N_{\\text{BFS}}(2, 5) = \\frac{2^{5+1} - 1}{2 - 1} = 2^6 - 1 = 63\\text{ nodes}$$',
    },
    {
      id: 'g307-t1-q23',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'A search space has branching factor $b = 4$ and maximum depth $m = 6$. Compare the **space complexity** scaling of BFS at $d = 6$ ($b^d$) versus DFS ($b \\cdot m$).',
      options: [
        { id: 'a', text: 'BFS scales as $4{,}096$; DFS scales as $24$' },
        { id: 'b', text: 'BFS scales as $1{,}024$; DFS scales as $24$' },
        { id: 'c', text: 'BFS scales as $4{,}096$; DFS scales as $10$' },
        { id: 'd', text: 'BFS scales as $24$; DFS scales as $4{,}096$' },
      ],
      correctAnswer: 'a',
      explanation:
        'BFS space complexity is $O(b^d) = 4^6 = 4{,}096$, whereas DFS stores only the active path and unexpanded siblings, giving linear space $O(b \\cdot m) = 4 \\times 6 = 24$.',
    },
    {
      id: 'g307-t1-q24',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'What are the worst-case **time** and **space** complexities of Depth-First Search (DFS) with branching factor $b$ and maximum depth $m$?',
      options: [
        { id: 'a', text: 'Time $O(b^d)$, Space $O(b^d)$' },
        { id: 'b', text: 'Time $O(b^m)$, Space $O(b \\cdot m)$' },
        { id: 'c', text: 'Time $O(b \\cdot m)$, Space $O(b^m)$' },
        { id: 'd', text: 'Time $O(b^d)$, Space $O(b \\cdot d)$' },
      ],
      correctAnswer: 'b',
      explanation:
        'DFS may explore the entire tree to maximum depth $m$ in the worst case ($O(b^m)$ time), but only keeps the current branch and unexpanded siblings in memory ($O(b \\cdot m)$ space).',
    },
    {
      id: 'g307-t1-q25',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Why is **Depth-First Search (DFS)** considered **incomplete** and **non-optimal** in general state graphs?',
      options: [
        { id: 'a', text: 'It runs out of memory before reaching depth $2$ on cyclic graphs' },
        { id: 'b', text: 'It can loop infinitely on cycles and return a deeper branch first' },
        { id: 'c', text: 'It ignores goal tests until every node in the graph is expanded' },
        { id: 'd', text: 'It requires negative edge weights to backtrack from dead ends' },
      ],
      correctAnswer: 'b',
      explanation:
        'Without cycle detection, DFS can become trapped in infinite loops (incomplete), and it may find a deep goal along the leftmost branch before exploring a shallower goal elsewhere (non-optimal).',
    },
    {
      id: 'g307-t1-q26',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'In the packet-routing graph ($A\\to B,C$; $B\\to D,E$; $C\\to F,G$; $D\\to G$) with alphabetical tie-breaking, what node expansion order and path does **BFS** (goal-test on dequeue) produce?',
      options: [
        { id: 'a', text: 'Expansion $\\langle A,B,D,G \\rangle$; path $A\\to B\\to D\\to G$ (length $3$)' },
        { id: 'b', text: 'Expansion $\\langle A,B,C,D,E,F,G \\rangle$; path $A\\to C\\to G$ (length $2$)' },
        { id: 'c', text: 'Expansion $\\langle A,C,G \\rangle$; path $A\\to C\\to G$ (length $2$)' },
        { id: 'd', text: 'Expansion $\\langle A,B,C,F,G \\rangle$; path $A\\to B\\to D\\to G$ (length $3$)' },
      ],
      correctAnswer: 'b',
      explanation:
        'BFS dequeues level by level: $A$ (adds $B,C$), $B$ (adds $D,E$), $C$ (adds $F,G$), $D$ (adds $G$), $E$, $F$, then $G$ (parent $C$). Expansion sequence is $\\langle A,B,C,D,E,F,G \\rangle$ (7 nodes) and optimal path is $A\\to C\\to G$ (2 edges).',
    },
    {
      id: 'g307-t1-q27',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'For the same packet-routing graph ($A\\to B,C$; $B\\to D,E$; $C\\to F,G$; $D\\to G$) with alphabetical tie-breaking, what node expansion order and path does **DFS** produce?',
      options: [
        { id: 'a', text: 'Expansion $\\langle A,B,D,G \\rangle$; path $A\\to B\\to D\\to G$ (length $3$)' },
        { id: 'b', text: 'Expansion $\\langle A,C,G \\rangle$; path $A\\to C\\to G$ (length $2$)' },
        { id: 'c', text: 'Expansion $\\langle A,B,E,D,G \\rangle$; path $A\\to B\\to D\\to G$ (length $3$)' },
        { id: 'd', text: 'Expansion $\\langle A,B,C,D,G \\rangle$; path $A\\to C\\to G$ (length $2$)' },
      ],
      correctAnswer: 'a',
      explanation:
        'With alphabetical tie-breaking on a LIFO stack, successors are pushed right-to-left: pop $A$ (push $C, B$), pop $B$ (push $E, D$), pop $D$ (push $G$), pop $G$. DFS expands 4 nodes $\\langle A,B,D,G \\rangle$ and returns suboptimal path $A\\to B\\to D\\to G$ (length 3).',
    },
    {
      id: 'g307-t1-q28',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'By what alternative name is **Uniform Cost Search (UCS)** known, and who invented it in 1959?',
      options: [
        { id: 'a', text: 'Bellman’s algorithm, invented by Richard Bellman in 1959' },
        { id: 'b', text: 'Dijkstra’s algorithm, invented by Edsger Dijkstra in 1959' },
        { id: 'c', text: 'Prim’s algorithm, invented by Robert Prim in 1959' },
        { id: 'd', text: 'Kruskal’s algorithm, invented by Joseph Kruskal in 1959' },
      ],
      correctAnswer: 'b',
      explanation:
        'Uniform Cost Search orders its priority queue by cumulative path cost $f(n) = g(n)$; it was invented by **Dijkstra in 1959** and is also known as **Dijkstra’s algorithm**.',
    },
    {
      id: 'g307-t1-q29',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'In **Uniform Cost Search (UCS)**, what happens if a newly generated node reaches a state already in the frontier with a **lower** cumulative cost $g(n)$?',
      options: [
        { id: 'a', text: 'The new node is discarded because the state is already queued' },
        { id: 'b', text: 'The frontier record is updated with the lower cost and new parent' },
        { id: 'c', text: 'The algorithm immediately terminates and returns the current path' },
        { id: 'd', text: 'Both costs are averaged to produce a smoothed frontier priority' },
      ],
      correctAnswer: 'b',
      explanation:
        'When a cheaper path is discovered to a state already in the frontier, UCS updates the frontier entry with the lower cumulative cost $g(n)$ and replaces its parent pointer.',
    },
    {
      id: 'g307-t1-q30',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'In the telecom UCS example ($S\\to A:2, B:5, C:4$; $A\\to D:7, E:3$; $B\\to E:2, G:8$; $C\\to F:3$; $D\\to G:1$; $E\\to D:2, G:5$; $F\\to G:6$ ms), what is the optimal path $p^*$ and minimal latency $C^*$?',
      options: [
        { id: 'a', text: '$S\\to A\\to E\\to G$ with $C^* = 10\\text{ ms}$' },
        { id: 'b', text: '$S\\to A\\to D\\to G$ with $C^* = 10\\text{ ms}$' },
        { id: 'c', text: '$S\\to A\\to E\\to D\\to G$ with $C^* = 8\\text{ ms}$' },
        { id: 'd', text: '$S\\to B\\to E\\to D\\to G$ with $C^* = 10\\text{ ms}$' },
      ],
      correctAnswer: 'c',
      explanation:
        'Tracing UCS: $g(A)=2$, $g(E)=2+3=5$, $g(D)$ updates from $9$ to $5+2=7$ via $E$, and $g(G)$ updates from $13 \\to 10 \\to 7+1=8$ via $D$. Optimal path: $S\\to A\\to E\\to D\\to G$ with $C^* = 2+3+2+1 = 8\\text{ ms}$.',
    },
    {
      id: 'g307-t1-q31',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'A weighted directed graph has edges $S\\to A(3)$, $S\\to B(1)$, $B\\to A(1)$, $A\\to G(4)$, and $B\\to G(7)$. Running **Uniform Cost Search** from $S$ to $G$, what is the optimal path cost $C^*$ and the cost of $A$ when $A$ is expanded?',
      options: [
        { id: 'a', text: '$g(A) = 3$, $C^* = 7$' },
        { id: 'b', text: '$g(A) = 2$, $C^* = 6$' },
        { id: 'c', text: '$g(A) = 2$, $C^* = 8$' },
        { id: 'd', text: '$g(A) = 3$, $C^* = 8$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Step 1: Expand $S \\Rightarrow B(1), A(3)$. Step 2: Dequeue $B(1) \\Rightarrow A$ updated to $1+1=2 < 3$, $G(8)$. Step 3: Dequeue $A(2) \\Rightarrow G$ updated to $2+4=6 < 8$. Step 4: Dequeue $G(6)$. Thus $g(A)=2$ and $C^*=6$.',
    },
    {
      id: 'g307-t1-q32',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'Which evaluation function $f(n)$ defines **Greedy Best-First Search**, and which classic problem illustrates greedy search in the lecture notes?',
      options: [
        { id: 'a', text: '$f(n) = g(n)$; illustrated by the 8-puzzle problem' },
        { id: 'b', text: '$f(n) = h(n)$; illustrated by the knapsack problem' },
        { id: 'c', text: '$f(n) = g(n) + h(n)$; illustrated by the knapsack problem' },
        { id: 'd', text: '$f(n) = d(n)$; illustrated by the travelling salesman problem' },
      ],
      correctAnswer: 'b',
      explanation:
        'Greedy Best-First Search orders its priority queue strictly by minimum heuristic estimate $f(n) = h(n)$ (estimated cost to goal), and the **knapsack problem** is cited as an illustration.',
    },
    {
      id: 'g307-t1-q33',
      topicId: 'ai-foundations-search',
      difficulty: 'conceptual',
      question:
        'How does **A* (A-star) Search** combine Uniform Cost Search and Greedy Best-First Search?',
      options: [
        { id: 'a', text: 'By minimizing $f(n) = g(n) + h(n)$, summing path cost and heuristic' },
        { id: 'b', text: 'By minimizing $f(n) = g(n) \\times h(n)$, multiplying cost and heuristic' },
        { id: 'c', text: 'By alternating one FIFO expansion with one LIFO expansion' },
        { id: 'd', text: 'By minimizing $f(n) = h(n) - g(n)$ to favor deeper frontier nodes' },
      ],
      correctAnswer: 'a',
      explanation:
        'A* uses $f(n) = g(n) + h(n)$, combining the historical cumulative path cost $g(n)$ from UCS with the estimated remaining cost $h(n)$ from Greedy Best-First Search.',
    },
    {
      id: 'g307-t1-q34',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'In the drone A* example ($h$: $S=11, A=7, B=8, C=6, D=3, E=4, G=0$; edges $S\\to A:4, S\\to B:3, A\\to C:5, A\\to D:5, B\\to C:4, B\\to E:6, C\\to D:3, C\\to G:8, D\\to G:3, E\\to G:5$ km), what is the expansion order and optimal path?',
      options: [
        { id: 'a', text: 'Expansion $\\langle S,A,B,D,G \\rangle$; path $S\\to A\\to D\\to G$ ($12\\text{ km}$)' },
        { id: 'b', text: 'Expansion $\\langle S,B,C,D,G \\rangle$; path $S\\to B\\to C\\to D\\to G$ ($13\\text{ km}$)' },
        { id: 'c', text: 'Expansion $\\langle S,B,E,G \\rangle$; path $S\\to B\\to E\\to G$ ($14\\text{ km}$)' },
        { id: 'd', text: 'Expansion $\\langle S,A,C,G \\rangle$; path $S\\to A\\to C\\to G$ ($17\\text{ km}$)' },
      ],
      correctAnswer: 'a',
      explanation:
        'From $S(f=11)$: $A(4+7=11)$ and $B(3+8=11)$. Tie-break by lower $h(A)=7$: expand $A \\Rightarrow D(9+3=12), C(9+6=15)$. Expand $B(11) \\Rightarrow C$ updates to $7+6=13$, $E(9+4=13)$. Expand $D(12) \\Rightarrow G(12+0=12)$. Expand $G(12)$. Optimal path: $S\\to A\\to D\\to G$ ($12\\text{ km}$).',
    },
    {
      id: 'g307-t1-q35',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'In the drone A* trace, node $C$ ($h(C)=6\\text{ km}$) is first reached via $A$ ($g=9$) and later reached via $B$ ($g=7$). How does its $f$-value update in the priority queue?',
      options: [
        { id: 'a', text: 'It updates from $f(C)=15$ to $f(C)=13$ with parent changed to $B$' },
        { id: 'b', text: 'It remains at $f(C)=15$ with parent $A$ because $A$ was expanded first' },
        { id: 'c', text: 'It updates from $f(C)=13$ to $f(C)=11$ with parent changed to $B$' },
        { id: 'd', text: 'It is removed from the frontier and moved directly to the Explored Set' },
      ],
      correctAnswer: 'a',
      explanation:
        'Via $A$: $g(C)=4+5=9 \\Rightarrow f(C)=9+6=15$. Via $B$: $g(C)=3+4=7 \\Rightarrow f(C)=7+6=13 < 15$. A* updates $C$ in the priority queue to $g=7, f=13$ with parent $B$.',
    },
    {
      id: 'g307-t1-q36',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'A graph has $S\\to A(2)$, $S\\to B(5)$, $A\\to G(6)$, $B\\to G(1)$ with heuristics $h(S)=6, h(A)=4, h(B)=1, h(G)=0$. What are $f(A)$ and $f(B)$ immediately after expanding $S$ in A* search, and which node is expanded next?',
      options: [
        { id: 'a', text: '$f(A)=6, f(B)=6$; expands $B$ first' },
        { id: 'b', text: '$f(A)=4, f(B)=5$; expands $A$ first' },
        { id: 'c', text: '$f(A)=6, f(B)=7$; expands $A$ first' },
        { id: 'd', text: '$f(A)=8, f(B)=6$; expands $B$ first' },
      ],
      correctAnswer: 'a',
      explanation:
        '$f(A) = g(A)+h(A) = 2+4 = 6$ and $f(B) = g(B)+h(B) = 5+1 = 6$. Since both have $f=6$, tie-breaking by lower heuristic $h(B)=1 < h(A)=4$ expands $B$ next (leading directly to $G$ with cost $5+1=6$).',
    },
    {
      id: 'g307-t1-q37',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'Continuing the graph $S\\to A(2)$, $S\\to B(5)$, $A\\to G(6)$, $B\\to G(1)$ with $h(S)=6, h(A)=4, h(B)=1, h(G)=0$, what path and total cost $C^*$ does A* return?',
      options: [
        { id: 'a', text: '$S\\to A\\to G$ with $C^* = 8$' },
        { id: 'b', text: '$S\\to B\\to G$ with $C^* = 6$' },
        { id: 'c', text: '$S\\to A\\to G$ with $C^* = 6$' },
        { id: 'd', text: '$S\\to B\\to G$ with $C^* = 5$' },
      ],
      correctAnswer: 'b',
      explanation:
        'Expanding $B$ ($g=5$) generates $G$ with $g(G)=5+1=6, f(G)=6+0=6$. Path $S\\to A\\to G$ has cost $2+6=8 > 6$, so A* dequeues $G$ with $C^* = 6$ along $S\\to B\\to G$.',
    },
    {
      id: 'g307-t1-q38',
      topicId: 'ai-foundations-search',
      difficulty: 'calculation',
      question:
        'In a search tree with branching factor $b = 5$, how many nodes are generated by BFS up to depth $d = 3$?',
      options: [
        { id: 'a', text: '$125$ nodes' },
        { id: 'b', text: '$155$ nodes' },
        { id: 'c', text: '$156$ nodes' },
        { id: 'd', text: '$625$ nodes' },
      ],
      correctAnswer: 'c',
      explanation:
        '$$N_{\\text{BFS}}(5, 3) = \\frac{5^{3+1} - 1}{5 - 1} = \\frac{625 - 1}{4} = \\frac{624}{4} = 156\\text{ nodes}$$',
    },
  ],
};
