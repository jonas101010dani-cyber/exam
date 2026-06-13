import { Question } from "../types";

// representational high-yield questions from MoE June 2025 / 2017 E.C. Exit Exam
export const moe2025Questions: Question[] = [
  {
    id: 1,
    domain: "OS",
    text: "According to the June 202x national guidelines, how does the Operating System prevent thread starvation in priority-based CPU scheduling environments?",
    options: [
      "By periodically executing the aging protocol to boost priority levels of dry processes over time",
      "By forcing all task execution structures to bind to a round-robin circular quantum",
      "By dynamically scaling CPU clocks during active core context switches",
      "By preempting high-priority processes immediately when I/O request rates decrease"
    ],
    answer: "A"
  },
  {
    id: 2,
    domain: "DBMS",
    text: "Under the MoE curriculum, which database dependency state is required to certify that a relation is in Boyce-Codd Normal Form (BCNF) rather than 3NF?",
    options: [
      "Every non-trivial functional dependency X -> Y must have X as a superkey",
      "The relation must satisfy multi-valued dependency decomposition criteria",
      "No non-prime attribute can be transitively dependent on any candidate key",
      "Non-prime attributes must be completely mutually exclusive from the primary key attributes"
    ],
    answer: "A"
  },
  {
    id: 3,
    domain: "Networks",
    text: "At which layer of the OSI model does the system handle data encryption, translation formats, and text compression protocols?",
    options: [
      "Application Layer",
      "Presentation Layer",
      "Session Layer",
      "Transport Layer"
    ],
    answer: "B"
  },
  {
    id: 4,
    domain: "Theory",
    text: "In the Theory of Computation, which of the following statements correctly differentiates the deterministic power of a Pushdown Automaton (DPDA) from a Non-Deterministic Pushdown Automaton (NPDA)?",
    options: [
      "NPDAs accept a strictly larger class of context-free languages than DPDAs",
      "DPDAs and NPDAs recognize exactly the same set of regular languages with identical state counts",
      "DPDAs can simulate NPDAs by using multiple parallel tape directories",
      "NPDAs have direct equivalence to Linear Bounded Automata without stack limits"
    ],
    answer: "A"
  },
  {
    id: 5,
    domain: "C++",
    text: "What is the primary operational difference in C++ between passing a function argument by pointer versus passing it by reference?",
    options: [
      "References can never be null and cannot be reassigned to represent a different object once bound",
      "Pointers do not require memory Allocation structures on the heap, while references must operate dynamically",
      "References allow calling private member functions directly, bypassing class constraints",
      "Pointers require standard template optimization to operate on structures in memory"
    ],
    answer: "A"
  },
  {
    id: 6,
    domain: "SE",
    text: "Under standard software product metrics, which form of module cohesion represents the strongest (most desirable) design characteristic?",
    options: [
      "Logical Cohesion",
      "Temporal Cohesion",
      "Functional Cohesion",
      "Sequential Cohesion"
    ],
    answer: "C"
  },
  {
    id: 7,
    domain: "AI",
    text: "Which of the following heuristics best describes the evaluation function f(n) characteristics of standard Greedy Best-First Search?",
    options: [
      "f(n) = g(n) + h(n), where g represents real cumulative path cost",
      "f(n) = h(n), which relies exclusively on the estimated straight-line cost to the destination goal",
      "f(n) = g(n), prioritizing backwards physical traversal depth",
      "f(n) matches alpha-beta terminal cutoffs"
    ],
    answer: "B"
  },
  {
    id: 8,
    domain: "DBMS",
    text: "In multi-user transaction control, how does the Wound-Wait scheme differ from the Wait-Die deadlock prevention protocol?",
    options: [
      "Wound-Wait is a preemptive scheme where older transactions abort/wound younger transactions rather than waiting",
      "Wait-Die immediately rolls back older transactions when a conflict triggers a lock demand",
      "Wound-Wait relies on validation phases in Optimistic Concurrency Control, while Wait-Die uses strict 2PL",
      "Wait-Die is authoritative and does not track timestamp generations"
    ],
    answer: "A"
  },
  {
    id: 9,
    domain: "Logic",
    text: "Which of the following reasoning models is characterized as deriving logically certain conclusions from set premises with 100% deduction safety?",
    options: [
      "Inductive Reasoning",
      "Abductive Reasoning",
      "Deductive Reasoning",
      "Analogical Reasoning"
    ],
    answer: "C"
  },
  {
    id: 10,
    domain: "Security",
    text: "Which type of security threat is specifically classified as a passive attack because it does not alter or disrupt messages directly?",
    options: [
      "Masquerade Attack",
      "Traffic Analysis / Eavesdropping",
      "Denial of Service (DoS)",
      "Replay Attack"
    ],
    answer: "B"
  }
];

// representational questions Gondar University CS Model Exit Exam
export const gondarModelQuestions: Question[] = [
  {
    id: 1,
    domain: "DBMS",
    text: "What does the 'Consistency' property in ACID guarantees concerning constraint violation?",
    options: [
      "A database state is only transitioned if it satisfies all declared schema rules, constraints, and triggers",
      "All active transactions have exclusive, un-interleaved access to resource locking records",
      "The results of a transaction are made permanent and survive any subsequent power failures",
      "The database utilizes a multi-version concurrency control system to hide active transactions"
    ],
    answer: "A"
  },
  {
    id: 2,
    domain: "OS",
    text: "Which of the following conditions is NOT a prerequisite for a CPU deadlock state to occur?",
    options: [
      "Mutual Exclusion",
      "Hold and Wait",
      "Preemption capabilities",
      "Circular Wait state"
    ],
    answer: "C"
  },
  {
    id: 3,
    domain: "Java",
    text: "In Java OOP, which access modifier restricts visibility to the same package and subclasses in alternate packages?",
    options: [
      "private",
      "protected",
      "default (package-private)",
      "public"
    ],
    answer: "B"
  },
  {
    id: 4,
    domain: "DS",
    text: "What is the worst-case time complexity of searching a target key in a standard Binary Search Tree of depth 'h' with 'n' nodes?",
    options: [
      "O(log n)",
      "O(1)",
      "O(n)",
      "O(n log n)"
    ],
    answer: "C"
  },
  {
    id: 5,
    domain: "SE",
    text: "Which lifecycle model is explicitly organized into concentric cycles of risk analysis, prototyping, and evolutionary engineering?",
    options: [
      "Classical Waterfall Model",
      "Spiral Model",
      "Iterative V-Model",
      "RAD (Rapid Application Development) Model"
    ],
    answer: "B"
  },
  {
    id: 6,
    domain: "Networks",
    text: "What is the primary function of a Subnet Mask in an IPv4 address configuration?",
    options: [
      "To distinguish the Network ID block of the address from the Host ID block",
      "To automatically request dynamic IP parameters from the DHCP cluster",
      "To maps logical domain names into physical network interface vectors",
      "To secure routing tables from external rogue spoofing packages"
    ],
    answer: "A"
  },
  {
    id: 7,
    domain: "Security",
    text: "In asymmetric cryptography schemes, if Sender Abebe wants to send an encrypted file to Receiver Almaz with guaranteed confidentiality, which key should Abebe use?",
    options: [
      "Abebe's Private Key",
      "Almaz's Public Key",
      "Abebe's Public Key",
      "Almaz's Private Key"
    ],
    answer: "B"
  },
  {
    id: 8,
    domain: "Theory",
    text: "Which of the following formal grammars represents Chomsky Type-2 Context-Free Language structures?",
    options: [
      "Grammars whose productions are of the form A -> α where α is any string of terminals and non-terminals",
      "Grammars restricted to αAβ -> αγβ rules with terminal limits",
      "Linear equations representing finite state transition matrices",
      "Regular expressions bound to deterministic string terminals"
    ],
    answer: "A"
  },
  {
    id: 9,
    domain: "Compiler",
    text: "During compiler optimization, what is 'Loop Invariant Relation Code Motion' designed to accomplish?",
    options: [
      "Moving statements that calculate identical values out of the loop block to reduce redundant execution cycles",
      "Rewriting recursion into iterations to improve thread stack space safety",
      "Deleting empty declarations that have no active references in scope",
      "Scaling the pointer array structures during parsing stages"
    ],
    answer: "A"
  },
  {
    id: 10,
    domain: "Computer Arch",
    text: "Which operational characteristic distinguishes RISC computer architecture from CISC architectures?",
    options: [
      "RISC features highly standardized and hardwired instructions with pipelining support",
      "RISC uses massive variable-length instructions with complex addressing modes",
      "CISC lacks support for multiple registers or multi-bus integration",
      "CISC relies purely on software emulation for standard arthimetic ops"
    ],
    answer: "A"
  }
];

// representational questions Haramaya University CS Model Exit Exam
export const haramayaModelQuestions: Question[] = [
  {
    id: 1,
    domain: "Networks",
    text: "How does the Address Resolution Protocol (ARP) operate in local computer networks?",
    options: [
      "It resolves a known logical IP address into its corresponding physical MAC address",
      "It maps domain names into physical network routers",
      "It leases dynamic IP parameters to connected hosts",
      "It proxies secure HTTPS transactions to firewall channels"
    ],
    answer: "A"
  },
  {
    id: 2,
    domain: "DS",
    text: "Which of the following standard data structures operates under the strict Last-In-First-Out (LIFO) queueing principle?",
    options: [
      "Singly Linked List queue",
      "Double Ended Queue",
      "Stack structure",
      "Binary Search Tree heap"
    ],
    answer: "C"
  },
  {
    id: 3,
    domain: "C++",
    text: "In C++, what does a 'private' destructor signify for a class context?",
    options: [
      "The class instance can only be deleted inside its own scoped member functions",
      "No objects of this class can be created on the heap directly",
      "The compiler forbids creating subclasses or virtual dependencies",
      "The destructor is automatically compiled with inline static descriptors"
    ],
    answer: "A"
  },
  {
    id: 4,
    domain: "OS",
    text: "Under virtual memory architectures, when does a standard 'Page Fault' occur in the thread workspace?",
    options: [
      "When the referenced page is not currently located in main physical RAM memory",
      "When two threads attempt to access the same directory offset simultaneously",
      "When the page size exceeds maximum hardware allocation dimensions",
      "When swap partition directories become disconnected from the system"
    ],
    answer: "A"
  },
  {
    id: 5,
    domain: "DBMS",
    text: "Under database storage mechanics, which index structure allocates search keys into specific buckets using a custom arithmetic hash function?",
    options: [
      "B+ Tree Index",
      "Clustered Index",
      "Hash-based Index",
      "Dense Index structures"
    ],
    answer: "C"
  },
  {
    id: 6,
    domain: "SE",
    text: "Which software metrics indicator describes how interconnected, dependent, or coupled individual modules are in a layout?",
    options: [
      "Cohesion metrics",
      "Coupling metrics",
      "Decomposition scale",
      "Cyclomatic Complexity"
    ],
    answer: "B"
  },
  {
    id: 7,
    domain: "Theory",
    text: "Which formal machine is capable of recognizing Context-Free Languages but NOT Context-Sensitive Languages?",
    options: [
      "Finite State Automaton (FSA)",
      "Pushdown Automaton (PDA)",
      "Linear Bounded Automaton (LBA)",
      "Universal Turing Machine"
    ],
    answer: "B"
  },
  {
    id: 8,
    domain: "AI",
    text: "Under standard machine learning paradigms, what operational trigger defines Unsupervised Learning?",
    options: [
      "The algorithm processes unlabeled, raw datasets to identify intrinsic structures and clusters without explicit assistance",
      "An active human actor grades each model output with specific numeric coordinates",
      "The training dataset features clean labeled target arrays with explicit test outputs",
      "The model operates with a cumulative penalty matrix on sequential actions"
    ],
    answer: "A"
  },
  {
    id: 9,
    domain: "Security",
    text: "What signature characteristic distinguishes a logical 'Worm' from a standard logical 'Virus' in malware threats?",
    options: [
      "Worms can self-replicate and spread automatically across networks page-by-page without requiring human interaction",
      "Viruses are completely harmless, acting strictly as tracking cookies",
      "Worms are designed exclusively for relational databases, whereas viruses target executables",
      "Viruses utilize asymmetric public keys to bypass gateway controls"
    ],
    answer: "A"
  },
  {
    id: 10,
    domain: "Compiler",
    text: "At which stage of compiler execution is the program's abstract syntax structure audited to verify that data types and scopes match perfectly?",
    options: [
      "Lexical Analysis stage",
      "Syntax Analysis stage",
      "Semantic Analysis stage",
      "Target Code Generation stage"
    ],
    answer: "C"
  }
];

// representational questions Woldia University CS Model Exit Exam
export const woldiaModelQuestions: Question[] = [
  {
    id: 1,
    domain: "OS",
    text: "Under Operating System process modeling, how does a Binary Semaphore differ from a Counting Semaphore?",
    options: [
      "A Binary Semaphore can take values strictly in the set {0, 1}, whereas a Counting Semaphore can hold arbitrary integer variables",
      "Counting semaphores cannot trigger preemption schedules on core engines",
      "Binary semaphores are implemented in virtual memory swap controllers only",
      "Counting semapointers are restricted to standard single-threaded environments"
    ],
    answer: "A"
  },
  {
    id: 2,
    domain: "DBMS",
    text: "Which of the following database normal forms guarantees the complete removal of redundancy in transitive dependencies?",
    options: [
      "1NF (First Normal Form)",
      "2NF (Second Normal Form)",
      "3NF (Third Normal Form)",
      "BCNF (Boyce-Codd Normal Form)"
    ],
    answer: "C"
  },
  {
    id: 3,
    domain: "Networks",
    text: "Under the MoE exit guidelines, what differentiates the transmission behavior of UDP from TCP protocols?",
    options: [
      "UDP is a connectionless and lightweight protocol without delivery guarantees, whereas TCP is connection-oriented with flow control",
      "TCP is stateless, making it faster for streaming high-capacity audio arrays",
      "UDP relies on 128-bit MAC routing addresses directly, bypassing subnet limits",
      "TCP is restricted to local gateway sub-channels, while UDP operates on global routing schemes"
    ],
    answer: "A"
  },
  {
    id: 4,
    domain: "C++",
    text: "In OOP languages, what operational property describes Method Overriding?",
    options: [
      "A subclass provides a modified, specific version of a method already declared in its superclass using the exact same signature",
      "A class specifies multiple methods sharing the exact same name but distinct parameter lists",
      "An object exposes its class constructors as public interfaces directly",
      "Static functions are bundled inside dynamic structs at compile-time"
    ],
    answer: "A"
  },
  {
    id: 5,
    domain: "DS",
    text: "In Algorithm analysis, which asymptotic notation is utilized to describe the strict loose maximum upper bound of running time?",
    options: [
      "Big-O (O)",
      "Omega (Ω)",
      "Theta (θ)",
      "Little-o"
    ],
    answer: "A"
  },
  {
    id: 6,
    domain: "Theory",
    text: "Which context-sensitive computing model features a read-write head that moves along an infinite tape with absolute, complete memory power?",
    options: [
      "Finite State Automaton",
      "Pushdown Automaton",
      "Linear Bounded Automaton",
      "Turing Machine"
    ],
    answer: "D"
  },
  {
    id: 7,
    domain: "SE",
    text: "In the Classical Waterfall development paradigm, which sequence correctly maps the progression of early stages?",
    options: [
      "Requirements -> System Design -> Coding & Unit Testing -> Integration -> Maintenance",
      "Coding -> Requirements -> Integration -> Maintenance -> System Design",
      "System Design -> Requirements -> Maintenance -> Integration -> Coding",
      "Requirements -> Integration -> System Design -> Coding -> Maintenance"
    ],
    answer: "A"
  },
  {
    id: 8,
    domain: "AI",
    text: "In Game Theory planning, what is the primary purpose of the Minimax Algorithm in game tree structures?",
    options: [
      "To find the optimal move that maximizes the utility score of the current player, assuming the opponent always plays optimally",
      "To search all leaves in uniform sequence speed without heuristics",
      "To balance weight parameters of deep convolutional neural layers",
      "To solve equations in linear programming"
    ],
    answer: "A"
  },
  {
    id: 9,
    domain: "Security",
    text: "In public-key cryptography infrastructures, what does a Digital Signature verify about the sender?",
    options: [
      "The message is authentic and originates from the genuine owner of the private key, with absolute non-repudiation and integrity",
      "The sender's IP coordinates match physical region metrics",
      "The sender's file system is protected against local spyware utilities",
      "The message was compiled with certified cross-compilers"
    ],
    answer: "A"
  },
  {
    id: 10,
    domain: "Compiler",
    text: "Which parsing approach is classified as an efficient, top-down predictive parser that operates recursively without backtracking?",
    options: [
      "Recursive Descent / LL(1)",
      "Shift-Reduce Operator Parser",
      "LR(1) Bottom-Up parser",
      "LALR compilation parser"
    ],
    answer: "A"
  }
];

// representational high-yield questions from Aman Nigussu's Comprehensive CS Exit Exam Prep Q-Bank
export const amanNigussuQuestions: Question[] = [
  {
    id: 1,
    domain: "SE",
    text: "In Aman Nigussu's exam bank, which design pattern decouples an abstraction from its implementation details so the two can change and evolve independently?",
    options: [
      "Bridge Pattern",
      "Adapter Pattern",
      "Singleton Pattern",
      "Observer Pattern"
    ],
    answer: "A"
  },
  {
    id: 2,
    domain: "DBMS",
    text: "What is the primary drawback of using the Shadow Paging recovery technique over Log-Based Dynamic recovery models in large database systems?",
    options: [
      "Increased disk fragmentation and high metadata overhead, making sequential transactions extremely expensive",
      "Lacks capability to execute complete rollback or point-in-time recovery",
      "Requires continuous manual intervention by the Database Administrator",
      "Does not support locking schemes in multi-user concurrent pipelines"
    ],
    answer: "A"
  },
  {
    id: 3,
    domain: "OS",
    text: "Under real-time operating systems scheduler strategies, what differentiates Rate-Monotonic (RM) scheduling from Earliest Deadline First (EDF) scheduling?",
    options: [
      "RM assigns static priorities proportional to task frequency frequencies, whereas EDF assigns dynamic priorities based on pending deadlines",
      "RM is preemptive, whereas EDF is strictly non-preemptive and sequential",
      "EDF is restricted to single-variable hardware registers",
      "RM guarantees 100% CPU lock avoidance in all conditions"
    ],
    answer: "A"
  },
  {
    id: 4,
    domain: "Networks",
    text: "In standard network routing, what is the primary purpose of the Border Gateway Protocol (BGP)?",
    options: [
      "To manage routing data exchanges across separate autonomous systems on the Global Internet",
      "To allocate dynamic IP configurations to client machines inside local subnets",
      "To secure DNS registrations from rogue external domain redirect systems",
      "To resolve logical host addresses into physical network interfaces"
    ],
    answer: "A"
  },
  {
    id: 5,
    domain: "Theory",
    text: "Under the Chomsky formal language hierarchy, which class is parsed and analyzed by standard Linear Bounded Automata (LBA)?",
    options: [
      "Type-1 Context-Sensitive Languages",
      "Type-0 Recursively Enumerable Languages",
      "Type-2 Context-Free Languages",
      "Type-3 Regular Languages"
    ],
    answer: "A"
  },
  {
    id: 6,
    domain: "DS",
    text: "Which of the following sorting algorithms operates with a deterministic worst-case and average-case time complexity of θ(n log n)?",
    options: [
      "Merge Sort",
      "Quick Sort",
      "Bubble Sort",
      "Insertion Sort"
    ],
    answer: "A"
  },
  {
    id: 7,
    domain: "Java",
    text: "In Java, what does the 'final' keyword accomplish when applied directly to a class declaration?",
    options: [
      "It prevents other classes from extending or inheriting from this class",
      "It makes all attributes and methods implicitly static and accessible",
      "It ensures instances can only be allocated on thread stacks",
      "It compiles the class with special debugging symbols"
    ],
    answer: "A"
  },
  {
    id: 8,
    domain: "Security",
    text: "Under Aman Nigussu's Security Blueprint, what role does a 'Salt' play in password hashing security protocols?",
    options: [
      "It adds a random, unique data string to the password plain-text before hashing to completely prevent precomputed Rainbow Table attacks",
      "It encrypts hashes with symmetric public key combinations",
      "It speeds up transaction lookup speeds inside the auth schema",
      "It verifies user IP coordinates against domain whitelists"
    ],
    answer: "A"
  },
  {
    id: 9,
    domain: "AI",
    text: "Which concept defines the 'Common Sense' reasoning problem, representing a primary challenge to modern Expert Systems in open scenarios?",
    options: [
      "The system handles only narrow, closed-domain logical implications and fails when faced with real-world contextual ambiguities",
      "The system requires highly expensive GPU cores to run basic heuristics",
      "Unsupervised learning is completely unsupported in multi-variable state graphs",
      "Algorithms lack proper mathematical representations for negative coordinates"
    ],
    answer: "A"
  },
  {
    id: 10,
    domain: "Compiler",
    text: "What does the 'S-attributed' grammar type signify concerning attribute valuation rules?",
    options: [
      "All semantic attributes in the grammar are strictly nested synthesized attributes derived from children nodes",
      "Attributes must be inherited downwards from the root nodes",
      "Grammars are parsed exclusively using SLR parsers",
      "Code is translated directly to machine level language without AST intermediate states linkers"
    ],
    answer: "A"
  }
];
