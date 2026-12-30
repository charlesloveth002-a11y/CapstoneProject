/* ==========================================================================
   Qurio Question Bank — Ordered Software & Design Curriculum (WD-001)
   4 progressive tracks · 10 ordered papers · 10 verified questions each (100 total)
   ========================================================================== */

(function (global) {
  "use strict";

  const TRACKS = [
    {
      id: "frontend",
      numeral: "Track I",
      label: "Frontend",
      title: "Frontend Development",
      subtitle: "Markup, visual layout, and browser JavaScript in sequence",
      badgeClass: "",
      cardClass: "",
    },
    {
      id: "backend",
      numeral: "Track II",
      label: "Backend",
      title: "Backend Engineering",
      subtitle: "Server-side languages and relational data persistence",
      badgeClass: "track-badge--backend",
      cardClass: "paper-card--backend",
    },
    {
      id: "fullstack",
      numeral: "Track III",
      label: "Full-Stack",
      title: "Full-Stack & Web Architecture",
      subtitle: "Type safety, version control, HTTP APIs, and security",
      badgeClass: "track-badge--fullstack",
      cardClass: "paper-card--fullstack",
    },
    {
      id: "design",
      numeral: "Track IV",
      label: "UI/UX & Core",
      title: "UI/UX Design & Core Languages",
      subtitle: "Interface craft, accessibility, Java, C, and data structures",
      badgeClass: "track-badge--design",
      cardClass: "paper-card--design",
    },
  ];

  const PAPERS = [
    /* ======================================================================
       01 · HTML5 & Web Semantics (FE-101)
       ====================================================================== */
    {
      id: "html",
      order: "01",
      trackId: "frontend",
      code: "FE-101",
      title: "HTML5 & Web Semantics",
      description:
        "Document structure, landmark elements, accessible forms, semantic tables, metadata, and script loading behavior.",
      topics: ["HTML5", "Forms", "Semantics", "ARIA"],
      secondsPerQuestion: 40,
      passMark: 70,
      questions: [
        {
          id: "ht-01",
          difficulty: "Foundational",
          prompt:
            "Which HTML element is most semantically appropriate for a self-contained composition, such as a blog entry or news dispatch, that can be syndicated independently?",
          options: ["<section>", "<article>", "<aside>", "<main>"],
          answer: 1,
          explanation:
            "The <article> element represents independent, self-contained content intended to be distributable on its own. A <section> groups related content within a broader document.",
        },
        {
          id: "ht-02",
          difficulty: "Foundational",
          prompt:
            "Why should the <!DOCTYPE html> declaration appear at the very top of an HTML5 document?",
          options: [
            "It imports default browser CSS resets automatically.",
            "It instructs the browser to render in standards mode rather than quirks mode.",
            "It enables JavaScript ES6 syntax inside inline scripts.",
            "It tells search engines the page is written in English.",
          ],
          answer: 1,
          explanation:
            "Omitting the doctype triggers legacy quirks mode in browsers, which alters box-model calculations and layout behavior. <!DOCTYPE html> activates standards mode.",
        },
        {
          id: "ht-03",
          difficulty: "Foundational",
          prompt:
            "How do you properly associate a <label> element with a form <input> so clicking the label focuses the input and screen readers announce it?",
          options: [
            "Match the label's name attribute to the input's class.",
            "Match the label's for attribute to the input's id attribute.",
            "Place the label immediately after the input with no attributes.",
            "Set the input's placeholder attribute to match the label text.",
          ],
          answer: 1,
          explanation:
            "Explicit association pairs label[for] with input[id] (or wraps the input directly inside <label>), improving both click-target usability and assistive-technology announcements.",
        },
        {
          id: "ht-04",
          difficulty: "Standard",
          prompt:
            "Which attribute on an <img> element signals that the image is purely decorative and should be ignored by screen readers?",
          options: ['alt=""', 'role="img"', 'aria-label="none"', 'loading="lazy"'],
          answer: 0,
          explanation:
            "An empty alt attribute (alt=\"\") marks an image as decorative so assistive technologies skip it. Omitting alt entirely may cause screen readers to announce the raw filename.",
        },
        {
          id: "ht-05",
          difficulty: "Standard",
          prompt:
            "What is the key difference between <button type=\"button\"> and <button> (no type attribute) inside a <form> element?",
          options: [
            "Both prevent form submission by default.",
            "A <button> without a type defaults to type=\"submit\" and submits the form.",
            "type=\"button\" cannot receive keyboard focus.",
            "There is no behavioral difference in HTML5.",
          ],
          answer: 1,
          explanation:
            "Inside a <form>, an untyped <button> defaults to type=\"submit\". Always specify type=\"button\" for non-submitting controls such as modal toggles or secondary actions.",
        },
        {
          id: "ht-06",
          difficulty: "Standard",
          prompt:
            "Which HTML element and attribute pair is used to explicitly tie a table header cell to the column it describes?",
          options: [
            '<td header="col">',
            '<th scope="col">',
            '<tr role="column">',
            '<thead label="col">',
          ],
          answer: 1,
          explanation:
            "Using <th scope=\"col\"> (or scope=\"row\") tells screen readers which column or row cells each header labels, making complex data tables navigable.",
        },
        {
          id: "ht-07",
          difficulty: "Standard",
          prompt:
            "In HTML5, which element is used to provide responsive image art-direction—serving entirely different cropped images based on media queries?",
          options: ["<figure>", "<canvas>", "<picture>", "<map>"],
          answer: 2,
          explanation:
            "The <picture> element wraps multiple <source media=\"...\"> tags and a fallback <img>, enabling both art direction and modern format fallbacks such as AVIF or WebP.",
        },
        {
          id: "ht-08",
          difficulty: "Advanced",
          prompt:
            "What distinguishes <script defer> from <script async> when placed inside the document <head>?",
          options: [
            "defer downloads in parallel and executes in document order after HTML parsing completes.",
            "async guarantees strict document-order execution before DOMContentLoaded.",
            "defer pauses HTML parsing while the script file downloads.",
            "async never runs until all images finish loading.",
          ],
          answer: 0,
          explanation:
            "Both download without blocking HTML parsing. Deferred scripts preserve order and run right after parsing completes; async scripts execute immediately upon download in unpredictable order.",
        },
        {
          id: "ht-09",
          difficulty: "Advanced",
          prompt:
            "Which attribute on an anchor tag (<a>) using target=\"_blank\" is recommended to prevent legacy reverse-tabnabbing and avoid exposing the referrer window?",
          options: ['rel="canonical"', 'rel="noopener noreferrer"', 'download="safe"', 'referrerpolicy="all"'],
          answer: 1,
          explanation:
            "Adding rel=\"noopener noreferrer\" isolates the newly opened tab from accessing window.opener and omits the Referer HTTP header.",
        },
        {
          id: "ht-10",
          difficulty: "Advanced",
          prompt:
            "Which ARIA attribute announces live status updates (such as form feedback or countdown warnings) to screen readers without shifting keyboard focus?",
          options: ["aria-hidden", "aria-live", "aria-expanded", "aria-pressed"],
          answer: 1,
          explanation:
            "aria-live (\"polite\" or \"assertive\") designates a live region so assistive technologies speak dynamically injected updates automatically.",
        },
      ],
    },

    /* ======================================================================
       02 · CSS3 & Modern Layout (FE-102)
       ====================================================================== */
    {
      id: "css",
      order: "02",
      trackId: "frontend",
      code: "FE-102",
      title: "CSS3 & Modern Layout",
      description:
        "Box model, specificity, Flexbox, CSS Grid, custom properties, responsive units, stacking contexts, and motion.",
      topics: ["CSS3", "Flexbox", "Grid", "Responsive"],
      secondsPerQuestion: 40,
      passMark: 70,
      questions: [
        {
          id: "cs2-01",
          difficulty: "Foundational",
          prompt:
            "When box-sizing: border-box is applied to an element with width: 300px, padding: 20px, and border: 2px solid black, what is its total rendered width?",
          options: ["300px", "340px", "344px", "260px"],
          answer: 0,
          explanation:
            "With border-box, the declared width includes both padding and border. Under the default content-box, total width would instead be 300 + 40 + 4 = 344px.",
        },
        {
          id: "cs2-02",
          difficulty: "Foundational",
          prompt:
            "Which CSS display mode is specifically designed for laying out child items simultaneously across both rows and columns?",
          options: [
            "display: flex",
            "display: inline-block",
            "display: grid",
            "display: flow-root",
          ],
          answer: 2,
          explanation:
            "CSS Grid is two-dimensional, controlling both row and column tracks simultaneously. Flexbox is primarily one-dimensional along a single main axis.",
        },
        {
          id: "cs2-03",
          difficulty: "Foundational",
          prompt: "Which unit scales strictly relative to the font size of the root <html> element?",
          options: ["em", "rem", "vw", "ch"],
          answer: 1,
          explanation:
            "rem ('root em') always references the computed font-size of the root <html> element, avoiding nested compounding issues associated with em.",
        },
        {
          id: "cs2-04",
          difficulty: "Standard",
          prompt: "Which of the following selectors has the highest CSS specificity?",
          options: [
            ".nav .link:hover",
            "header#top a.active",
            "#nav .menu > li > a",
            "#sidebar ul.links li.item a.ext",
          ],
          answer: 3,
          explanation:
            "Specificity compares (IDs, classes/pseudo-classes/attributes, elements). Option D scores (1, 3, 3), outranking (1, 1, 2) for B and C and (0, 3, 0) for A.",
        },
        {
          id: "cs2-05",
          difficulty: "Standard",
          prompt:
            "In Flexbox with flex-direction: row, which property aligns flex items vertically along the cross axis?",
          options: ["justify-content", "align-items", "flex-wrap", "order"],
          answer: 1,
          explanation:
            "justify-content distributes space along the main axis (horizontal for row), while align-items aligns items along the cross axis (vertical for row).",
        },
        {
          id: "cs2-06",
          difficulty: "Standard",
          prompt: "What does the following responsive CSS declaration achieve?",
          code: "grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));",
          options: [
            "Creates exactly 260 columns of 1px each.",
            "Wraps columns automatically so each stays at least 260px wide and grows to share remaining space.",
            "Fixes the grid container width to 260px on all screens.",
            "Forces horizontal scrolling whenever fewer than three cards exist.",
          ],
          answer: 1,
          explanation:
            "auto-fit with minmax(260px, 1fr) packs as many 260px+ columns as fit in the container and stretches them proportionally to fill leftover width without media queries.",
        },
        {
          id: "cs2-07",
          difficulty: "Standard",
          prompt:
            "How does position: sticky behave inside a scrollable container?",
          options: [
            "It always removes the element from normal document flow.",
            "It behaves as relative until a scroll offset threshold is reached, then sticks inside its containing block.",
            "It pins the element permanently relative to the browser viewport regardless of parent overflow.",
            "It collapses the element height to zero when scrolling.",
          ],
          answer: 1,
          explanation:
            "A sticky element remains in normal flow like relative positioning until scrolled past its offset (e.g., top: 0), then adheres within the bounds of its parent container.",
        },
        {
          id: "cs2-08",
          difficulty: "Standard",
          prompt:
            "Which CSS custom property syntax provides a fallback color if --brand-accent is undefined?",
          options: [
            "color: var(--brand-accent || #184231);",
            "color: var(--brand-accent, #184231);",
            "color: fallback(--brand-accent, #184231);",
            "color: default(--brand-accent: #184231);",
          ],
          answer: 1,
          explanation:
            "The CSS var() function accepts an optional comma-separated fallback value as its second argument: var(--custom-prop, fallback).",
        },
        {
          id: "cs2-09",
          difficulty: "Advanced",
          prompt:
            "Which CSS media feature detects whether a user has requested reduced motion in their operating system settings?",
          options: [
            "@media (animation: off)",
            "@media (prefers-reduced-motion: reduce)",
            "@media (motion-level: low)",
            "@media (reduced-transitions: true)",
          ],
          answer: 1,
          explanation:
            "Wrapping transitions and animations in @media (prefers-reduced-motion: reduce) respects accessibility needs for users sensitive to motion.",
        },
        {
          id: "cs2-10",
          difficulty: "Advanced",
          prompt:
            "Why might z-index: 9999 on a child element fail to appear above another element outside its parent?",
          options: [
            "z-index only accepts values between -10 and 100.",
            "Its parent creates a separate stacking context (e.g., via transform, opacity < 1, or positioned z-index).",
            "z-index has no effect inside modern browsers supporting Grid.",
            "Only elements with display: block support z-index.",
          ],
          answer: 1,
          explanation:
            "A child's z-index is resolved strictly inside its parent's stacking context. Properties such as transform, opacity below 1, filter, or isolation: isolate form a new stacking context.",
        },
      ],
    },

    /* ======================================================================
       03 · JavaScript ES6+ (FE-103)
       ====================================================================== */
    {
      id: "javascript",
      order: "03",
      trackId: "frontend",
      code: "FE-103",
      title: "JavaScript (ES6+)",
      description:
        "Scope, closures, the event loop, Promises and async/await, array methods, DOM events, and equality semantics.",
      topics: ["ES6+", "Async", "Closures", "DOM"],
      secondsPerQuestion: 45,
      passMark: 70,
      questions: [
        {
          id: "js-01",
          difficulty: "Foundational",
          prompt: "Which keyword declares a block-scoped variable whose binding cannot be reassigned?",
          options: ["var", "let", "const", "static"],
          answer: 2,
          explanation:
            "const is block-scoped and forbids reassigning the binding itself (though properties of an object referenced by const can still be mutated).",
        },
        {
          id: "js-02",
          difficulty: "Foundational",
          prompt: "Which array method returns a brand-new array containing only elements that satisfy a predicate function?",
          options: [".map()", ".filter()", ".forEach()", ".reduce()"],
          answer: 1,
          explanation:
            ".filter() creates a new array keeping items where the callback returns truthy. .map() transforms every element 1-to-1; .forEach() returns undefined.",
        },
        {
          id: "js-03",
          difficulty: "Standard",
          prompt: "What does the following snippet log to the console?",
          code: "console.log(0.1 + 0.2 === 0.3);\nconsole.log(typeof null);",
          options: [
            'true, "null"',
            'false, "object"',
            'true, "object"',
            'false, "undefined"',
          ],
          answer: 1,
          explanation:
            "Binary floating-point arithmetic evaluates 0.1 + 0.2 to 0.30000000000000004 (false). For historical reasons in JS's original type tag, typeof null returns \"object\".",
        },
        {
          id: "js-04",
          difficulty: "Standard",
          prompt: "What value is assigned to result using closures?",
          code: "function makeCounter(start) {\n  let count = start;\n  return () => ++count;\n}\nconst next = makeCounter(5);\nnext();\nconst result = next();",
          options: ["5", "6", "7", "undefined"],
          answer: 2,
          explanation:
            "The returned function closes over count. Calling next() once increments count to 6; calling it a second time increments and returns 7.",
        },
        {
          id: "js-05",
          difficulty: "Standard",
          prompt:
            "What is the primary advantage of event delegation on a parent container over attaching listeners to every child element?",
          options: [
            "It prevents bubbling across the entire document.",
            "A single listener handles events from existing and dynamically added descendants via bubbling.",
            "Delegated listeners execute before HTML parsing finishes.",
            "It automatically validates HTML form fields.",
          ],
          answer: 1,
          explanation:
            "Event delegation uses bubbling to manage many child controls through one ancestor listener, lowering memory use and handling newly inserted DOM nodes effortlessly.",
        },
        {
          id: "js-06",
          difficulty: "Standard",
          prompt: "What does the optional chaining expression evaluate to?",
          code: "const user = { profile: null };\nconst city = user?.profile?.address?.city ?? 'Unknown';",
          options: ["null", "undefined", "'Unknown'", "Throws TypeError"],
          answer: 2,
          explanation:
            "Optional chaining (?.) short-circuits safely to undefined when profile is null, and nullish coalescing (??) supplies 'Unknown' for null or undefined.",
        },
        {
          id: "js-07",
          difficulty: "Advanced",
          prompt: "In what order are the log statements emitted by the JavaScript event loop?",
          code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');",
          options: ["A, B, C, D", "A, D, B, C", "A, D, C, B", "A, C, D, B"],
          answer: 2,
          explanation:
            "Synchronous code runs first (A, D). Next, the microtask queue drains completely (Promise callback C) before the next macrotask executes (setTimeout callback B).",
        },
        {
          id: "js-08",
          difficulty: "Advanced",
          prompt: "Which Promise combinator settles as soon as all input promises settle, returning each status and value or reason?",
          options: [
            "Promise.all()",
            "Promise.race()",
            "Promise.allSettled()",
            "Promise.any()",
          ],
          answer: 2,
          explanation:
            "Promise.allSettled() never short-circuits on rejection; it returns an array of { status, value/reason } objects once every promise completes.",
        },
        {
          id: "js-09",
          difficulty: "Standard",
          prompt:
            "Which client-side storage mechanism persists across browser restarts, is isolated per origin, and is never automatically attached to HTTP headers?",
          options: ["HTTP cookies", "sessionStorage", "localStorage", "Cache-Control"],
          answer: 2,
          explanation:
            "localStorage persists across browser restarts and stays strictly client-side. sessionStorage clears when the tab closes, while cookies ride along with HTTP requests.",
        },
        {
          id: "js-10",
          difficulty: "Advanced",
          prompt: "What happens when accessing a let variable inside its block before its declaration line?",
          options: [
            "It evaluates to undefined due to var-style hoisting.",
            "It throws a ReferenceError because it resides in the Temporal Dead Zone (TDZ).",
            "It automatically reads from window.",
            "It evaluates to null.",
          ],
          answer: 1,
          explanation:
            "let and const declarations are hoisted to their block scope but remain uninitialized until the declaration executes; reading them earlier throws a ReferenceError.",
        },
      ],
    },

    /* ======================================================================
       04 · Python Programming (BE-201)
       ====================================================================== */
    {
      id: "python",
      order: "04",
      trackId: "backend",
      code: "BE-201",
      title: "Python Programming",
      description:
        "Core data structures, list comprehensions, mutability, context managers, generators, OOP, and exception handling.",
      topics: ["Python 3", "OOP", "Generators", "Stdlib"],
      secondsPerQuestion: 45,
      passMark: 70,
      questions: [
        {
          id: "py-01",
          difficulty: "Foundational",
          prompt: "Which built-in Python collection is ordered, immutable, and allows duplicate elements?",
          options: ["list", "set", "tuple", "dict"],
          answer: 2,
          explanation:
            "A tuple preserves element order and permits duplicates, but its contents cannot be reassigned after creation—making tuples hashable when all items are hashable.",
        },
        {
          id: "py-02",
          difficulty: "Foundational",
          prompt: "What does the following list comprehension produce?",
          code: "nums = [x * 2 for x in range(5) if x % 2 == 1]",
          options: ["[0, 2, 4, 6, 8]", "[2, 6]", "[1, 3]", "[0, 4, 8]"],
          answer: 1,
          explanation:
            "range(5) yields 0, 1, 2, 3, 4. Filtering odd values leaves 1 and 3; doubling each produces [2, 6].",
        },
        {
          id: "py-03",
          difficulty: "Foundational",
          prompt: "Which statement properly checks whether a variable value is None in idiomatic Python (PEP 8)?",
          options: ["if value == None:", "if value is None:", "if value === None:", "if value.isNone():"],
          answer: 1,
          explanation:
            "None is a singleton object in Python. Comparing with 'is' checks object identity directly and cannot be fooled by custom __eq__ methods.",
        },
        {
          id: "py-04",
          difficulty: "Standard",
          prompt: "Why is using a context manager (with open(...) as f:) preferred over manually calling f.close()?",
          options: [
            "It doubles disk read speed automatically.",
            "It guarantees the file resource is closed cleanly even if an exception occurs inside the block.",
            "It converts binary files to UTF-8 strings.",
            "It suppresses all runtime exceptions silently.",
          ],
          answer: 1,
          explanation:
            "The with statement invokes __exit__() on leaving the block regardless of normal exit or raised exception, preventing leaked file handles.",
        },
        {
          id: "py-05",
          difficulty: "Standard",
          prompt: "What is the output of this code snippet involving slicing?",
          code: "word = 'python'\nprint(word[::-1])",
          options: ["python", "nohtyp", "pytho", "yhton"],
          answer: 1,
          explanation:
            "A slice step of -1 traverses the sequence from end to start, reversing 'python' into 'nohtyp'.",
        },
        {
          id: "py-06",
          difficulty: "Standard",
          prompt: "What is the classic pitfall in the following function definition?",
          code: "def append_item(val, items=[]):\n    items.append(val)\n    return items",
          options: [
            "Lists cannot be returned from functions in Python.",
            "The default list is created once at definition time and shared across calls.",
            "append() mutates val instead of items.",
            "Default arguments must appear before positional arguments.",
          ],
          answer: 1,
          explanation:
            "Mutable default arguments are evaluated once when def executes, not on each call. Use items=None and initialize inside the function body.",
        },
        {
          id: "py-07",
          difficulty: "Standard",
          prompt: "In Python, what makes a function a generator?",
          options: [
            "Using the @staticmethod decorator",
            "Containing the yield keyword instead of returning all items at once",
            "Accepting *args and **kwargs parameters",
            "Importing the collections module",
          ],
          answer: 1,
          explanation:
            "yield pauses function execution and produces one value lazily per iteration, maintaining internal state with minimal memory overhead.",
        },
        {
          id: "py-08",
          difficulty: "Standard",
          prompt: "What does dict.get('role', 'guest') return if 'role' is not present in the dictionary?",
          options: ["Raises KeyError", "None", "'guest'", "False"],
          answer: 2,
          explanation:
            "dict.get(key, default) safely retrieves the value if the key exists and returns the provided fallback ('guest') instead of raising KeyError.",
        },
        {
          id: "py-09",
          difficulty: "Advanced",
          prompt: "What is the primary purpose of Python's virtual environment tool (python -m venv)?",
          options: [
            "Compiling Python scripts directly into native machine code",
            "Isolating project-specific packages and dependencies from the global interpreter",
            "Running multiple OS kernels simultaneously",
            "Encrypting .py source files for deployment",
          ],
          answer: 1,
          explanation:
            "Virtual environments give each project its own site-packages directory so conflicting dependency versions do not break other projects.",
        },
        {
          id: "py-10",
          difficulty: "Advanced",
          prompt: "What does the @wraps(func) decorator from functools do inside a custom decorator?",
          options: [
            "Caches the return value of the decorated function automatically",
            "Preserves the wrapped function's metadata such as __name__ and __doc__",
            "Executes the function asynchronously on a worker thread",
            "Prevents the wrapped function from raising exceptions",
          ],
          answer: 1,
          explanation:
            "Without @functools.wraps, the wrapper replaces the target function's __name__, __doc__, and annotations, complicating debugging and documentation.",
        },
      ],
    },

    /* ======================================================================
       05 · PHP & Server-Side Web (BE-202)
       ====================================================================== */
    {
      id: "php",
      order: "05",
      trackId: "backend",
      code: "BE-202",
      title: "PHP & Server-Side Web",
      description:
        "Strict comparisons, superglobals, PDO prepared statements, password hashing, sessions, namespaces, and XSS defence.",
      topics: ["PHP 8", "PDO", "Sessions", "Security"],
      secondsPerQuestion: 45,
      passMark: 70,
      questions: [
        {
          id: "ph-01",
          difficulty: "Foundational",
          prompt: "Which operator checks both value AND data type equality in PHP?",
          options: ["==", "=", "===", "!="],
          answer: 2,
          explanation:
            "=== performs strict comparison without type juggling, whereas == coerces types (e.g., 0 == '0' is true while 0 === '0' is false).",
        },
        {
          id: "ph-02",
          difficulty: "Foundational",
          prompt: "Which PHP superglobal holds variables sent via an HTTP POST request body (such as a form submission)?",
          options: ["$_GET", "$_POST", "$_ENV", "$_SERVER"],
          answer: 1,
          explanation:
            "$_POST contains associative form data sent via HTTP POST. Query-string parameters live in $_GET, and request/server metadata lives in $_SERVER.",
        },
        {
          id: "ph-03",
          difficulty: "Foundational",
          prompt: "Which PHP function converts special HTML characters to entities to help prevent Cross-Site Scripting (XSS) when echoing untrusted text?",
          options: ["htmlspecialchars()", "addslashes()", "md5()", "trim()"],
          answer: 0,
          explanation:
            "htmlspecialchars($str, ENT_QUOTES, 'UTF-8') encodes <, >, &, \", and ' so user input renders safely as text rather than executable markup.",
        },
        {
          id: "ph-04",
          difficulty: "Standard",
          prompt: "Why should database queries using PDO rely on prepared statements with bound parameters?",
          options: [
            "They bypass database indexing completely.",
            "They separate SQL structure from user-supplied data, preventing SQL injection.",
            "They automatically back up tables after every query.",
            "They eliminate the need for database credentials.",
          ],
          answer: 1,
          explanation:
            "Prepared statements send the query template separately from parameter values so malicious input cannot alter the SQL command syntax.",
        },
        {
          id: "ph-05",
          difficulty: "Standard",
          prompt: "Which pair of built-in PHP functions is the secure standard for hashing and verifying user passwords?",
          options: [
            "md5() and sha1()",
            "base64_encode() and base64_decode()",
            "password_hash() and password_verify()",
            "crypt() with a hardcoded static salt",
          ],
          answer: 2,
          explanation:
            "password_hash() uses strong adaptive algorithms (bcrypt / Argon2) with unique random salts per password, and password_verify() checks them in constant time.",
        },
        {
          id: "ph-06",
          difficulty: "Standard",
          prompt: "What is the key difference between include and require when the target PHP file cannot be found?",
          options: [
            "require stops execution with a fatal error; include emits a warning and continues.",
            "include stops execution with a fatal error; require emits only a notice.",
            "require can only load JSON files.",
            "There is no difference in PHP 8.",
          ],
          answer: 0,
          explanation:
            "Use require (or require_once) for essential dependencies such as bootstrap files or configuration; a missing file halts execution immediately.",
        },
        {
          id: "ph-07",
          difficulty: "Standard",
          prompt: "What does the PHP null coalescing assignment operator ($config['port'] ??= 8080;) do?",
          options: [
            "Always overwrites $config['port'] with 8080.",
            "Assigns 8080 only if $config['port'] is not set or is null.",
            "Deletes $config['port'] if it equals 8080.",
            "Compares $config['port'] strictly against 8080.",
          ],
          answer: 1,
          explanation:
            "??= sets the left-hand variable to the right-hand expression only when it is unset or null, leaving valid falsy values like 0 or '' intact.",
        },
        {
          id: "ph-08",
          difficulty: "Standard",
          prompt: "Before reading or writing $_SESSION variables in a PHP script, which function must be called (before sending output)?",
          options: ["session_init()", "session_start()", "start_cookie()", "header_session()"],
          answer: 1,
          explanation:
            "session_start() creates or resumes the session and sends the session cookie header, so it must execute before any body output is flushed.",
        },
        {
          id: "ph-09",
          difficulty: "Advanced",
          prompt: "What does declaring declare(strict_types=1); at the top of a PHP file enforce?",
          options: [
            "Disables all dynamic arrays across the project.",
            "Prevents implicit scalar type coercion for function argument and return types in calls made from that file.",
            "Automatically converts every function into a static method.",
            "Forces all variables to be immutable constants.",
          ],
          answer: 1,
          explanation:
            "With strict_types=1, passing a string \"42\" to a parameter typed int throws a TypeError instead of silently coercing it to 42.",
        },
        {
          id: "ph-10",
          difficulty: "Advanced",
          prompt: "What role does Composer play in modern PHP development?",
          options: [
            "It replaces Apache or Nginx as the production HTTP server.",
            "It manages project dependencies and generates PSR-4 class autoloaders.",
            "It compiles PHP files into WebAssembly binaries.",
            "It executes client-side DOM scripts in the browser.",
          ],
          answer: 1,
          explanation:
            "Composer is PHP's standard dependency manager (composer.json / composer.lock) and provides PSR-4 autoloading so classes load cleanly without manual require chains.",
        },
      ],
    },

    /* ======================================================================
       06 · SQL & Relational Databases (BE-203)
       ====================================================================== */
    {
      id: "sql",
      order: "06",
      trackId: "backend",
      code: "BE-203",
      title: "SQL & Relational Databases",
      description:
        "Joins, filtering vs aggregation, foreign keys, indexing, normalization, subqueries, and ACID transactions.",
      topics: ["SQL", "Joins", "Indexing", "ACID"],
      secondsPerQuestion: 45,
      passMark: 70,
      questions: [
        {
          id: "sq-01",
          difficulty: "Foundational",
          prompt: "Which SQL clause filters grouped aggregate rows (such as COUNT(*) > 5) after GROUP BY has been computed?",
          options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
          answer: 1,
          explanation:
            "WHERE filters individual rows before grouping; HAVING filters summarized groups after GROUP BY and aggregate functions execute.",
        },
        {
          id: "sq-02",
          difficulty: "Foundational",
          prompt: "Which join returns every row from the left table along with matching rows from the right table (or NULLs if no match exists)?",
          options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"],
          answer: 1,
          explanation:
            "LEFT (OUTER) JOIN preserves all rows from the left table and fills right-side columns with NULL when no matching record exists.",
        },
        {
          id: "sq-03",
          difficulty: "Foundational",
          prompt: "What is the primary purpose of a foreign key constraint?",
          options: [
            "To encrypt column values on disk",
            "To enforce referential integrity between related tables",
            "To sort query results alphabetically by default",
            "To prevent DELETE statements globally",
          ],
          answer: 1,
          explanation:
            "A foreign key ensures values in a referencing column correspond to an existing row (typically a primary key) in the parent table.",
        },
        {
          id: "sq-04",
          difficulty: "Standard",
          prompt: "Under the ACID properties of database transactions, what does 'Atomicity' guarantee?",
          options: [
            "Queries run simultaneously on separate CPU cores.",
            "Either all operations within a transaction commit together, or none take effect.",
            "Committed records are replicated across three data centres.",
            "Indexes rebuild after every SELECT query.",
          ],
          answer: 1,
          explanation:
            "Atomicity makes a transaction indivisible: if any step fails, every prior change in that transaction rolls back.",
        },
        {
          id: "sq-05",
          difficulty: "Standard",
          prompt: "Why does checking WHERE email = NULL fail to match NULL rows in standard SQL?",
          options: [
            "NULL represents an unknown value, so comparisons must use IS NULL.",
            "Email columns cannot store NULL values.",
            "SQL requires == NULL instead of = NULL.",
            "You must wrap NULL in single quotes ('NULL').",
          ],
          answer: 0,
          explanation:
            "In SQL three-valued logic, any equality comparison with NULL yields UNKNOWN (not TRUE). Use IS NULL or IS NOT NULL.",
        },
        {
          id: "sq-06",
          difficulty: "Standard",
          prompt: "What is the main trade-off of adding many indexes to a heavily write-active SQL table?",
          options: [
            "SELECT queries become slower while INSERT/UPDATE become faster.",
            "Read lookups speed up, but INSERT, UPDATE, and DELETE incur extra maintenance overhead and disk usage.",
            "Indexes automatically drop foreign key constraints.",
            "Primary keys can no longer be unique.",
          ],
          answer: 1,
          explanation:
            "Indexes accelerate reads dramatically, but every write must update affected index structures (typically B-trees) and consumes extra storage.",
        },
        {
          id: "sq-07",
          difficulty: "Standard",
          prompt: "Which query finds the top 5 most expensive products in PostgreSQL or MySQL?",
          code: "SELECT name, price\nFROM products\nORDER BY price DESC\nLIMIT 5;",
          options: [
            "Returns the 5 cheapest products.",
            "Returns the 5 highest-priced products sorted highest to lowest.",
            "Returns 5 arbitrary rows then sorts them.",
            "Deletes all rows except the top 5.",
          ],
          answer: 1,
          explanation:
            "ORDER BY price DESC sorts from highest to lowest before LIMIT 5 restricts the result set to the first five rows.",
        },
        {
          id: "sq-08",
          difficulty: "Standard",
          prompt: "What distinguishes UNION from UNION ALL?",
          options: [
            "UNION removes duplicate rows; UNION ALL retains all rows including duplicates.",
            "UNION ALL sorts results alphabetically automatically.",
            "UNION requires tables with identical names.",
            "UNION ALL can only combine two rows.",
          ],
          answer: 0,
          explanation:
            "UNION performs deduplication across the combined sets (which adds sorting/hashing cost), whereas UNION ALL appends everything directly.",
        },
        {
          id: "sq-09",
          difficulty: "Advanced",
          prompt: "Which statement best describes Third Normal Form (3NF) in relational schema design?",
          options: [
            "Every table must have at most three columns.",
            "Every non-key attribute depends on the key, the whole key, and nothing but the key (no transitive dependencies).",
            "All tables must be merged into a single denormalized sheet.",
            "Foreign keys are prohibited to improve speed.",
          ],
          answer: 1,
          explanation:
            "3NF eliminates transitive dependencies where a non-key column depends on another non-key column, reducing update anomalies and duplicate data.",
        },
        {
          id: "sq-10",
          difficulty: "Advanced",
          prompt: "Which SQL window function assigns a unique sequential rank to rows within a partition without gaps?",
          options: ["GROUP BY", "ROW_NUMBER()", "COALESCE()", "TRUNCATE()"],
          answer: 1,
          explanation:
            "ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...) numbers every row sequentially (1, 2, 3...) without collapsing rows like GROUP BY does.",
        },
      ],
    },

    /* ======================================================================
       07 · TypeScript & Modern Tooling (FS-301)
       ====================================================================== */
    {
      id: "typescript",
      order: "07",
      trackId: "fullstack",
      code: "FS-301",
      title: "TypeScript & Modern Tooling",
      description:
        "Static types, unions, interfaces, generics, type narrowing, unknown vs any, utility types, and strict compiler checks.",
      topics: ["TypeScript", "Generics", "Strict Mode", "Tooling"],
      secondsPerQuestion: 45,
      passMark: 70,
      questions: [
        {
          id: "ts-01",
          difficulty: "Foundational",
          prompt: "When does TypeScript perform its type checking?",
          options: [
            "At runtime inside the user's browser",
            "At compile/build time before emitting plain JavaScript",
            "Only during HTTP POST requests",
            "Only inside Node.js databases",
          ],
          answer: 1,
          explanation:
            "TypeScript types are erased during compilation. They catch bugs statically at build time and emit standard JavaScript that browsers and Node execute.",
        },
        {
          id: "ts-02",
          difficulty: "Foundational",
          prompt: "Why is unknown generally preferred over any when handling unvalidated external data (such as parsed JSON)?",
          options: [
            "unknown runs faster in V8.",
            "unknown forces you to narrow or validate the value's type before performing operations on it.",
            "any is forbidden inside Node.js.",
            "unknown automatically validates JSON schemas at runtime.",
          ],
          answer: 1,
          explanation:
            "any disables type checking entirely, allowing unsafe property access. unknown is the type-safe top type requiring explicit checks before use.",
        },
        {
          id: "ts-03",
          difficulty: "Foundational",
          prompt: "Which TypeScript utility type makes every property of an interface optional?",
          options: ["Required<T>", "Readonly<T>", "Partial<T>", "Pick<T, K>"],
          answer: 2,
          explanation:
            "Partial<User> turns every field of User into an optional property, which is handy for patch/update payloads.",
        },
        {
          id: "ts-04",
          difficulty: "Standard",
          prompt: "What does the following union type restrict status to?",
          code: "type RequestStatus = 'idle' | 'loading' | 'success' | 'error';",
          options: [
            "Any lowercase string",
            "Exactly one of those four literal string values",
            "An array containing all four strings",
            "A numeric enum starting at 0",
          ],
          answer: 1,
          explanation:
            "A string literal union constrains the variable to those exact four values, enabling autocomplete and compile-time checks against typos.",
        },
        {
          id: "ts-05",
          difficulty: "Standard",
          prompt: "What is the role of the type parameter <T> in this generic function?",
          code: "function first<T>(items: T[]): T | undefined {\n  return items[0];\n}",
          options: [
            "It restricts items to strings only.",
            "It preserves the caller's element type so the return type matches the input array.",
            "It converts items to a tuple at runtime.",
            "It forces items to be non-empty.",
          ],
          answer: 1,
          explanation:
            "Generics capture the type passed at the call site: calling first([1, 2]) infers number | undefined instead of losing type information.",
        },
        {
          id: "ts-06",
          difficulty: "Standard",
          prompt: "Which property modifier prevents reassigning a field on a TypeScript object type after initialization?",
          options: ["final", "readonly", "immutable", "sealed"],
          answer: 1,
          explanation:
            "Prefixing a property with readonly (e.g., readonly id: string) instructs the compiler to reject reassignment attempts.",
        },
        {
          id: "ts-07",
          difficulty: "Standard",
          prompt: "How does TypeScript use 'structural typing' (often called duck typing)?",
          options: [
            "Two types are compatible if they share the required shape and property types, even with different names.",
            "Two types match only if one explicitly extends the other.",
            "Classes can only implement a single interface.",
            "Object literals cannot satisfy interfaces.",
          ],
          answer: 0,
          explanation:
            "Unlike nominal type systems (e.g., Java), TypeScript checks compatibility by structure: if a value has all required properties with compatible types, it matches.",
        },
        {
          id: "ts-08",
          difficulty: "Standard",
          prompt: "What does strictNullChecks: true in tsconfig.json catch?",
          options: [
            "Unused CSS classes",
            "Potentially dereferencing null or undefined without guarding against them first",
            "Missing semicolons at line endings",
            "Slow network requests",
          ],
          answer: 1,
          explanation:
            "With strictNullChecks enabled, null and undefined are distinct types and cannot be assigned to string or number unless explicitly allowed via a union.",
        },
        {
          id: "ts-09",
          difficulty: "Advanced",
          prompt: "What is a discriminated union in TypeScript?",
          options: [
            "A union of primitive types like string | number",
            "A union of object types sharing a common literal tag property (e.g., kind or status) that enables safe narrowing",
            "A type that forbids switch statements",
            "A deprecated syntax replaced by namespaces",
          ],
          answer: 1,
          explanation:
            "Checking the shared literal discriminant (e.g., if (res.status === 'error')) narrows the union precisely to that variant's properties.",
        },
        {
          id: "ts-10",
          difficulty: "Advanced",
          prompt: "Which utility type creates a new object type by excluding specific keys from an existing type?",
          options: ["Extract<T, U>", "Omit<T, K>", "Record<K, T>", "ReturnType<T>"],
          answer: 1,
          explanation:
            "Omit<User, 'passwordHash'> builds a safe public view of User with the listed keys removed.",
        },
      ],
    },

    /* ======================================================================
       08 · Git, REST APIs & Web Security (FS-302)
       ====================================================================== */
    {
      id: "apis-git",
      order: "08",
      trackId: "fullstack",
      code: "FS-302",
      title: "Git, REST APIs & Web Security",
      description:
        "Git branching and history, HTTP methods and status codes, REST conventions, CORS, CSRF, XSS, and authentication hygiene.",
      topics: ["Git", "REST", "HTTP", "OWASP"],
      secondsPerQuestion: 45,
      passMark: 70,
      questions: [
        {
          id: "ag-01",
          difficulty: "Foundational",
          prompt: "Which Git command stages modifications and creates a new local snapshot after git add?",
          options: ["git push", "git commit", "git fetch", "git merge"],
          answer: 1,
          explanation:
            "git add places changes in the staging area; git commit records them permanently into local repository history. git push uploads commits to a remote.",
        },
        {
          id: "ag-02",
          difficulty: "Foundational",
          prompt: "Which HTTP status code indicates that a request failed due to a conflict with the resource's current state (such as a duplicate email)?",
          options: ["401 Unauthorized", "403 Forbidden", "409 Conflict", "429 Too Many Requests"],
          answer: 2,
          explanation:
            "409 Conflict signals a state mismatch on the server. 401 means unauthenticated; 403 means authenticated but lacking permission.",
        },
        {
          id: "ag-03",
          difficulty: "Foundational",
          prompt: "Which HTTP method is conventionally used to perform a partial update to an existing REST resource?",
          options: ["GET", "POST", "PATCH", "OPTIONS"],
          answer: 2,
          explanation:
            "PATCH updates only the specified fields of a resource; PUT replaces the entire representation; POST typically creates a new resource.",
        },
        {
          id: "ag-04",
          difficulty: "Standard",
          prompt: "What does it mean for an HTTP method like PUT or DELETE to be 'idempotent'?",
          options: [
            "It can never fail with a 5xx error.",
            "Sending the exact same request multiple times leaves the server in the same state as sending it once.",
            "It always returns an empty response body.",
            "It bypasses browser caching.",
          ],
          answer: 1,
          explanation:
            "Idempotency allows safe network retries: repeating PUT /users/7 with the same payload results in the same stored state, unlike non-idempotent POST requests.",
        },
        {
          id: "ag-05",
          difficulty: "Standard",
          prompt: "What is the key difference between git fetch and git pull?",
          options: [
            "git fetch downloads remote commits without modifying your working branch; git pull fetches and merges/rebases them.",
            "git pull only works for deleted branches.",
            "git fetch pushes local commits automatically.",
            "They are identical aliases.",
          ],
          answer: 0,
          explanation:
            "git fetch updates remote-tracking references safely so you can inspect incoming changes before integrating them with git merge or git rebase.",
        },
        {
          id: "ag-06",
          difficulty: "Standard",
          prompt: "What is the purpose of Cross-Origin Resource Sharing (CORS) headers on an API?",
          options: [
            "To encrypt JSON payloads without HTTPS",
            "To let a server declare which external origins' browser scripts are allowed to read its responses",
            "To compress images served over HTTP",
            "To authenticate users automatically with passwords",
          ],
          answer: 1,
          explanation:
            "CORS is enforced by browsers on top of the Same-Origin Policy. Response headers like Access-Control-Allow-Origin opt trusted origins in.",
        },
        {
          id: "ag-07",
          difficulty: "Standard",
          prompt: "Which cookie attribute prevents client-side JavaScript (document.cookie) from reading an authentication session cookie?",
          options: ["Secure", "HttpOnly", "Max-Age", "Path=/"],
          answer: 1,
          explanation:
            "HttpOnly shields session cookies from theft via injected JavaScript (XSS). Pair it with Secure (HTTPS-only) and SameSite=Lax or Strict.",
        },
        {
          id: "ag-08",
          difficulty: "Standard",
          prompt: "In RESTful APIs, what is the primary distinction between HTTP 401 and HTTP 403?",
          options: [
            "401 means missing/invalid authentication; 403 means authenticated user lacks authorization/permission.",
            "401 is a server crash; 403 is a missing route.",
            "403 asks the user to retry with HTTP/1.1.",
            "They mean the exact same thing.",
          ],
          answer: 0,
          explanation:
            "401 Unauthorized actually checks identity ('who are you?'); 403 Forbidden checks permission ('you cannot access this resource').",
        },
        {
          id: "ag-09",
          difficulty: "Advanced",
          prompt: "Why should you avoid committing a .env file containing live API keys to a public Git repository?",
          options: [
            "Git cannot track files that start with a dot.",
            "Even if deleted in a later commit, secrets remain permanently readable in Git commit history and must be rotated.",
            "Browsers automatically download .env files from GitHub.",
            "Node.js refuses to run if .env is committed.",
          ],
          answer: 1,
          explanation:
            "Add .env to .gitignore and commit only a sanitized .env.example. Once pushed, treat any exposed credential as compromised and rotate it immediately.",
        },
        {
          id: "ag-10",
          difficulty: "Advanced",
          prompt: "Which security attack tricks an authenticated user's browser into submitting an unwanted state-changing request to a site where they are logged in?",
          options: [
            "Clickjacking",
            "Cross-Site Request Forgery (CSRF)",
            "DNS poisoning",
            "Buffer overflow",
          ],
          answer: 1,
          explanation:
            "CSRF abuses automatic browser cookie attachment. Mitigations include SameSite cookies, anti-CSRF synchronizer tokens, and origin checks.",
        },
      ],
    },

    /* ======================================================================
       09 · UI/UX Design & Accessibility (UX-401)
       ====================================================================== */
    {
      id: "ui-ux",
      order: "09",
      trackId: "design",
      code: "UX-401",
      title: "UI/UX Design & Accessibility",
      description:
        "Visual hierarchy, contrast ratios, typography measure, spacing systems, usability heuristics, and inclusive interaction design.",
      topics: ["UI/UX", "WCAG", "Typography", "Heuristics"],
      secondsPerQuestion: 40,
      passMark: 70,
      questions: [
        {
          id: "ux-01",
          difficulty: "Foundational",
          prompt: "What is the minimum WCAG 2.1 Level AA color contrast ratio required for normal-sized body text against its background?",
          options: ["2.5 : 1", "3.0 : 1", "4.5 : 1", "7.0 : 1"],
          answer: 2,
          explanation:
            "WCAG 2.1 AA requires 4.5:1 for normal text and 3:1 for large text (18pt regular / 14pt bold). Level AAA raises normal text to 7:1.",
        },
        {
          id: "ux-02",
          difficulty: "Foundational",
          prompt: "What is generally regarded as the most comfortable line length (measure) for sustained reading of body prose?",
          options: ["20–30 characters", "45–75 characters", "110–140 characters", "Full edge-to-edge monitor width"],
          answer: 1,
          explanation:
            "Lines around 50–75 characters (e.g., max-width: 65ch) help the reader's eye track cleanly from line end back to the start of the next line.",
        },
        {
          id: "ux-03",
          difficulty: "Foundational",
          prompt: "In Jakob Nielsen's usability heuristics, what does 'Visibility of system status' emphasize?",
          options: [
            "Displaying raw server logs to all users",
            "Keeping users promptly informed about what is happening via clear feedback (loading states, progress, confirmation)",
            "Making all navigation menus visible at once",
            "Showing database version numbers in the footer",
          ],
          answer: 1,
          explanation:
            "Users should never wonder whether a click worked or how much remains—progress bars, subtle button states, and confirmation notices build trust.",
        },
        {
          id: "ux-04",
          difficulty: "Standard",
          prompt: "Why should interfaces avoid relying on color alone to communicate form errors or pass/fail status?",
          options: [
            "Color renders slowly on mobile GPUs.",
            "Users with color-vision deficiencies or monochrome displays may miss the distinction without text labels or icons.",
            "CSS prohibits changing border colors dynamically.",
            "Color-only feedback violates HTML syntax.",
          ],
          answer: 1,
          explanation:
            "Always pair status colors with explicit text labels (e.g., 'Incorrect', 'Passed') or distinct icon shapes to satisfy WCAG 1.4.1 (Use of Color).",
        },
        {
          id: "ux-05",
          difficulty: "Standard",
          prompt: "What does Fitts's Law predict about interactive buttons and touch targets?",
          options: [
            "Brighter buttons always load faster.",
            "Larger and closer targets are significantly quicker and easier to acquire accurately.",
            "Users prefer vertical text over horizontal labels.",
            "Dropdown menus should always contain at least 20 items.",
          ],
          answer: 1,
          explanation:
            "Fitts's Law guides generously sized touch targets (typically 40–48px minimum) and placing primary actions near where the user's focus already rests.",
        },
        {
          id: "ux-06",
          difficulty: "Standard",
          prompt: "In a layout system, what is the primary benefit of an 8px (or 4px) consistent spacing scale?",
          options: [
            "It eliminates the need for typography.",
            "It creates visual rhythm, alignment consistency, and predictable proportions across components.",
            "It forces every component to share the same font size.",
            "It shrinks image file sizes automatically.",
          ],
          answer: 1,
          explanation:
            "Stepped spacing tokens (4, 8, 12, 16, 24, 32, 48px) prevent arbitrary pixel drift and establish clear proximity relationships.",
        },
        {
          id: "ux-07",
          difficulty: "Standard",
          prompt: "What is the Gestalt Law of Proximity used for in UI design?",
          options: [
            "Placing every footer link inside a modal",
            "Grouping related labels and controls closer together so users perceive them as one unit without heavy boxes",
            "Hiding secondary content behind carousels",
            "Matching font weights across unrelated sections",
          ],
          answer: 1,
          explanation:
            "Elements placed near one another are instinctively perceived as related, reducing visual clutter by relying on whitespace instead of excessive borders.",
        },
        {
          id: "ux-08",
          difficulty: "Standard",
          prompt: "What is the difference between low-fidelity wireframes and high-fidelity prototypes?",
          options: [
            "Wireframes focus on structure, flow, and hierarchy quickly; high-fidelity prototypes reflect final visual polish and interactive states.",
            "Wireframes must always be coded in React.",
            "High-fidelity prototypes contain no text labels.",
            "They are interchangeable terms.",
          ],
          answer: 0,
          explanation:
            "Low-fidelity wireframes let teams validate layout and user flow before investing time in typography, imagery, and micro-interactions.",
        },
        {
          id: "ux-09",
          difficulty: "Advanced",
          prompt: "What does Hick's Law advise when designing navigation bars or action toolbars?",
          options: [
            "Decision time increases with the number and complexity of choices presented simultaneously.",
            "Users prefer reading all documentation before clicking anything.",
            "Adding animations speeds up cognitive processing.",
            "Every screen must feature at least three pop-up dialogs.",
          ],
          answer: 0,
          explanation:
            "Curating options into clear primary actions and progressive disclosure reduces cognitive load and helps users decide confidently.",
        },
        {
          id: "ux-10",
          difficulty: "Advanced",
          prompt: "Why is setting outline: none globally on focused elements without a custom :focus-visible replacement considered an accessibility defect?",
          options: [
            "It breaks Flexbox alignment in Safari.",
            "Keyboard-only users lose the visual indicator showing which control currently has focus.",
            "Screen readers stop reading headings.",
            "It disables mouse hover effects.",
          ],
          answer: 1,
          explanation:
            "Use :focus-visible to display crisp, high-contrast focus rings for keyboard navigation without distracting mouse clicks.",
        },
      ],
    },

    /* ======================================================================
       10 · Java, C & Core CS (CS-402)
       ====================================================================== */
    {
      id: "java-c",
      order: "10",
      trackId: "design",
      code: "CS-402",
      title: "Java, C & Core CS",
      description:
        "OOP and the JVM in Java, pointers and manual memory in C, Big-O notation, foundational data structures, and algorithms.",
      topics: ["Java", "C", "Big-O", "Data Structures"],
      secondsPerQuestion: 45,
      passMark: 70,
      questions: [
        {
          id: "jc-01",
          difficulty: "Foundational",
          prompt: "What is the worst-case time complexity of binary search on a sorted array of n elements?",
          options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
          answer: 1,
          explanation:
            "Binary search halves the remaining search space on every comparison, resulting in O(log n) worst-case runtime.",
        },
        {
          id: "jc-02",
          difficulty: "Foundational",
          prompt: "Which data structure operates strictly according to Last-In, First-Out (LIFO) ordering?",
          options: ["Queue", "Stack", "Hash Table", "Graph"],
          answer: 1,
          explanation:
            "A stack pops the most recently pushed element first (LIFO), backing call frames, undo histories, and balanced-parentheses checkers.",
        },
        {
          id: "jc-03",
          difficulty: "Foundational",
          prompt: "In Java, what is the role of the Java Virtual Machine (JVM)?",
          options: [
            "It replaces Git for version control.",
            "It executes compiled Java bytecode across platforms, handling memory management and garbage collection.",
            "It styles HTML pages inside browsers.",
            "It translates Python files directly into SQL.",
          ],
          answer: 1,
          explanation:
            "javac compiles source code into portable .class bytecode, which any platform-specific JVM executes ('write once, run anywhere').",
        },
        {
          id: "jc-04",
          difficulty: "Standard",
          prompt: "In Java, why should you compare two String objects' text contents using .equals() rather than ==?",
          options: [
            "== compares object references (memory identity), whereas .equals() compares character contents.",
            "== causes a syntax error on Strings.",
            ".equals() ignores uppercase and lowercase automatically.",
            "== only works inside static methods.",
          ],
          answer: 0,
          explanation:
            "Two separately constructed String objects can hold identical characters at different heap addresses; == returns false while .equals() returns true.",
        },
        {
          id: "jc-05",
          difficulty: "Standard",
          prompt: "In C, what does a pointer variable store?",
          options: [
            "A formatted text string",
            "The memory address of another variable or buffer",
            "A compiled function header",
            "An automatic garbage-collection counter",
          ],
          answer: 1,
          explanation:
            "Pointers hold memory addresses (e.g., int *p = &x;). Dereferencing (*p) reads or writes the value stored at that address.",
        },
        {
          id: "jc-06",
          difficulty: "Standard",
          prompt: "What happens in C if memory allocated via malloc() is never released with free() while the program keeps allocating more?",
          options: [
            "C's garbage collector reclaims it every minute.",
            "A memory leak occurs, steadily exhausting available heap memory.",
            "The compiler inserts free() automatically on every line.",
            "The CPU reduces clock speed safely.",
          ],
          answer: 1,
          explanation:
            "C requires manual heap management: every malloc/calloc allocation should have a matching free() once the data is no longer needed.",
        },
        {
          id: "jc-07",
          difficulty: "Standard",
          prompt: "Which sorting algorithm guarantees O(n log n) time complexity in best, average, and worst cases?",
          options: ["Bubble sort", "Insertion sort", "Merge sort", "Quicksort"],
          answer: 2,
          explanation:
            "Merge sort always splits the input evenly and merges in linear time, guaranteeing O(n log n). Quicksort can degrade to O(n²) with poor pivots.",
        },
        {
          id: "jc-08",
          difficulty: "Standard",
          prompt: "Which traversal of a binary search tree (BST) visits nodes in ascending sorted order?",
          options: ["Pre-order", "In-order", "Post-order", "Breadth-first"],
          answer: 1,
          explanation:
            "In-order traversal visits left subtree, current node, then right subtree—producing keys in non-decreasing sorted order.",
        },
        {
          id: "jc-09",
          difficulty: "Advanced",
          prompt: "In Java, what distinguishes an interface from an abstract class (in typical OOP design)?",
          options: [
            "A class may implement multiple interfaces to satisfy contracts, but can extend only a single superclass.",
            "Abstract classes cannot declare concrete methods.",
            "Interfaces cannot be referenced as variable types.",
            "Java forbids constructors in abstract classes.",
          ],
          answer: 0,
          explanation:
            "Java uses single inheritance for classes (extends) and multiple inheritance for contracts (implements), favoring composition through interfaces.",
        },
        {
          id: "jc-10",
          difficulty: "Advanced",
          prompt: "In C, why must every C-string stored in a char array end with the null terminator '\\0'?",
          options: [
            "To trigger colored terminal output",
            "So standard string functions like strlen() and printf(\"%s\") know where the string ends in memory",
            "To allow negative indices",
            "To encrypt the string on disk",
          ],
          answer: 1,
          explanation:
            "C arrays do not carry runtime length metadata; library functions scan bytes until encountering the '\\0' byte.",
        },
      ],
    },
  ];

  global.QurioQuestions = {
    TRACKS,
    PAPERS,
    getTrackById: function (id) {
      return TRACKS.find((track) => track.id === id) || null;
    },
    getPaperById: function (id) {
      return PAPERS.find((paper) => paper.id === id) || null;
    },
    getPapersByTrack: function (trackId) {
      return PAPERS.filter((paper) => paper.trackId === trackId);
    },
    getTotalQuestionCount: function () {
      return PAPERS.reduce((sum, paper) => sum + paper.questions.length, 0);
    },
  };
})(window);
