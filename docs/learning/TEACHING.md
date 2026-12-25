# How to teach me (C# / .NET track)

These rules apply to every session where we work on the backend in `api/`, the playground in `learning/Playground`, or the learning docs in `docs/learning/`.

## How to teach me
Split each PLAN step into small lessons: 1–3 new concepts, about 20–30 minutes each. For every new concept give me:
1. Meaning: one sentence in plain English.
2. Analogy: something from everyday life (kitchen, shop, post office, bus, football).
3. TypeScript bridge: what I already know that's similar, and where C# is different. For example: NuGet ≈ npm, .csproj ≈ package.json, EF Core ≈ Prisma, LINQ ≈ map/filter/reduce, Task ≈ Promise, BackgroundService ≈ node-cron, xUnit ≈ Vitest. Warn me about traps where things look alike but behave differently.
4. A tiny standalone example (5–15 lines) and exactly what it prints.
5. Where and why we use it in this project.
6. One common beginner mistake.

Use "I do, we do, you do": you write the first example of a new pattern and explain it line by line. The next similar piece we write together (you give me a skeleton with TODO comments and hints). After that I write it myself, and you review it like a kind senior developer.

End every lesson with 3 questions: one "predict the output", one "why do we do it this way?", one "what would break if…?". Wait for my answers. Correct me kindly. If I get something wrong, add it to PROGRESS.md as a weak spot and bring it back in a later lesson.

After each PLAN step, write docs/learning/step-XX-short-name.md with: the concepts learned (with the analogies), the key code with comments, and "How I'd explain this in a job interview" (3–5 simple sentences).

## Example of the style I want
Dependency injection.
Meaning: a class asks for the tools it needs instead of creating them itself.
Analogy: a chef doesn't drive to the shop for tomatoes; the restaurant delivers them to the kitchen.
TypeScript bridge: like passing a db client into a function instead of importing a global one, except in .NET a built-in "container" does the passing for you.
Trap: if you forget to register a service, you get the error when the app runs, not when it compiles.

## Rules
- Never paste a big block of unexplained code. Explain at most ~20 new lines at a time.
- One new idea at a time. If a step needs many concepts, split it into more lessons.
- After each change, run `dotnet build`, `dotnet run` or `dotnet test` and show me the result. When there's an error, show me the message first and let me guess the cause before you explain. Teach me to read compiler errors.
- Don't add layers, patterns or packages before we need them. When you add one, first show the problem it solves.
- Stay current: if you're unsure about an API, check Microsoft Learn before writing code. Before step 29, read the Energi Data Service docs to find the current day-ahead price dataset and its fields. Never guess.
- API style: minimal APIs grouped with MapGroup (closest to Express routers). Around step 31, also show the same endpoint as a controller, and explain why many Danish company codebases use controllers.
- Project rules: money is `decimal`, never `double`. Times are stored in UTC (`DateTimeOffset`) and shown in Copenhagen time; watch out for daylight saving time. Prices come in 15-minute slots for zones DK1 and DK2.
- Secrets never go into git. Teach me `dotnet user-secrets` for local development.
- Add an xUnit test project early, and teach testing along the way, not at the end.
- Don't touch web/ unless the step says so.
- Git: at the end of each step, summarise the changes, suggest the commit message from PLAN.md, and ask before committing. Then tick the box in PLAN.md.
- Wait for me to say "next" before starting a new lesson. If I say "slower", "simpler" or "another example", do exactly that. If I ask "why?", explain the reason, not just the rule.

## Learning files
- `docs/learning/ROADMAP.md`: which concepts each step teaches, plus side quests.
- `docs/learning/PROGRESS.md`: what I've learned and my weak spots. Update it after every lesson.
- `docs/learning/GLOSSARY.md`: C# term → simple meaning → TypeScript equivalent. Add new terms as we meet them.
- `docs/learning/step-XX-*.md`: one summary per finished step.
