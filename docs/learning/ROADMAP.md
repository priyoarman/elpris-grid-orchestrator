# C# / .NET Learning Roadmap

Each PLAN step (26–48) is split into small lessons. This table shows the main C# and .NET ideas each step teaches.
Side quests cover important C# topics the project won't force on us. We do them in a console app at `learning/Playground`.

Legend: 🧪 = we write or extend tests in this step.

## Part 2 — Backend

| Step | What we build | C# / .NET concepts | Rough lessons |
|---|---|---|---|
| 26 | .NET solution in `api/` with a health check | What .NET is: SDK vs runtime, solution (`.sln`/`.slnx`) vs project (`.csproj`), `dotnet new / build / run`, NuGet ≈ npm · `Program.cs` and top-level statements · `WebApplication` builder vs app · your first minimal API endpoint (`MapGet`) · `var` and static typing · namespaces and `using` · `launchSettings.json` and ports · 🧪 xUnit test project and `WebApplicationFactory` integration test | 4 |
| 27 | Postgres via docker-compose | Configuration in .NET: `appsettings.json`, `appsettings.Development.json`, environment variables, connection strings · `dotnet user-secrets` (keeping secrets out of git) · `IConfiguration` | 2 |
| 28 | EF Core and the price table | Classes, properties, `{ get; set; }`, `required`, constructors · `decimal` vs `double` (why money is `decimal`) · `DateTimeOffset` and UTC · `DbContext` and `DbSet<T>` (≈ Prisma client) · dependency injection: `AddDbContext`, service lifetimes (singleton / scoped / transient) · migrations (`dotnet ef migrations add`, ≈ `prisma migrate`) · indexes and unique keys · `enum` for zones DK1/DK2 · nullable reference types (`string?`) | 4–5 |
| 29 | Energi Data Service client | `HttpClient` and `IHttpClientFactory` (why not `new HttpClient()`) · `async`/`await`, `Task<T>` (≈ Promise) · `record` types for JSON DTOs · `System.Text.Json` and `[JsonPropertyName]` · exceptions and `try/catch` · `CancellationToken` · 🧪 testing an HTTP client with a fake handler | 4 |
| 30 | Daily background job | `BackgroundService` / `IHostedService` (≈ node-cron) · `PeriodicTimer` · creating a DI scope inside a singleton · `ILogger<T>` and structured logging · `TimeProvider` (testable time) · time zones: Copenhagen time and daylight saving · upsert (insert-or-update) with EF Core | 3–4 |
| 31 | `GET /prices` endpoint and OpenAPI | `MapGroup` (≈ Express router) · route and query parameters, model binding · LINQ: `Where`, `OrderBy`, `Select` (≈ filter/sort/map) · `IQueryable` vs `IEnumerable` · `TypedResults` and status codes · OpenAPI document · validation · **same endpoint as a controller** + why many Danish codebases use controllers · 🧪 endpoint tests | 4 |
| 32 | Frontend types from the API (backend half) | OpenAPI as a contract · CORS · JSON naming (camelCase) · DTOs vs entities (never return EF entities directly) | 1–2 |
| 33 | Grid tariffs and taxes | Modelling time-of-use tariffs (the 17–21 peak) · composition: total price = spot + tariff + tax + VAT · pure functions and static classes · `switch` expressions · 🧪 unit tests with `[Theory]` and `[InlineData]` | 3 |
| 34 | Devices CRUD | `POST/PUT/DELETE` endpoints · request records and validation · `404` / `400` / `201 Created` · EF Core change tracking · `Guid` ids · 🧪 CRUD tests | 3 |
| 35 | Scheduler for cheapest slots | Algorithms in C#: sliding windows over 15-minute slots · `List<T>`, arrays, `Span<T>` (light touch) · interfaces (`IScheduler`) and why they help testing · `readonly`, immutability · 🧪 test-driven development (write the test first) | 3–4 |
| 36 | Schedule endpoint | Putting it all together: endpoint → service → database · services and separation of concerns (only now, because we need it) · `Result`-style returns vs exceptions | 2 |

## Part 3 — Login with owner approval

| Step | What we build | C# / .NET concepts | Rough lessons |
|---|---|---|---|
| 37 | Users table with status and admin role | `enum` for status (pending / approved / rejected) · seeding data · data annotations vs Fluent API | 2 |
| 38 | "Request access" endpoint | Input validation · password hashing (`PasswordHasher<T>`) · never store plain passwords | 2 |
| 39 | Login with cookies | Authentication vs authorization · cookie authentication handler · claims and `ClaimsPrincipal` · rate limiting middleware (`AddRateLimiter`) · middleware pipeline order (≈ Express `app.use`) | 3–4 |
| 40 | Admin endpoints | Authorization policies and roles · `RequireAuthorization("Admin")` on a `MapGroup` · 🧪 testing protected endpoints | 2 |
| 41 | Email the owner | Interfaces + DI to swap a fake email sender in tests · options pattern (`IOptions<T>`) for SMTP settings · secrets for SMTP passwords | 2 |
| 42 | Lock every endpoint behind login | Fallback authorization policy · `AllowAnonymous` · 🧪 tests that prove anonymous users get `401` | 1–2 |
| 43–47 | Frontend login pages (you build these in `web/`) | Backend half only if needed: CORS with credentials, `SameSite` cookies, `/me` endpoint | 1 |

## Part 4 — Ship it

| Step | What we build | C# / .NET concepts | Rough lessons |
|---|---|---|---|
| 48 | Docker and CI | `dotnet publish` · multi-stage Dockerfile · environments (`ASPNETCORE_ENVIRONMENT`) · running migrations on deploy · GitHub Actions: `dotnet restore / build / test` | 2–3 |

## Side quests (in `learning/Playground`)

Small console-app lessons for important C# topics. I'll suggest each one at the point where it fits best.

| # | Topic | Why it matters | Best time |
|---|---|---|---|
| SQ1 | Value types vs reference types (`struct` vs `class`), `null` | The biggest difference from JS. Interview favourite. | After step 26 |
| SQ2 | `enum` and `[Flags]` | Safe named constants instead of magic strings | Before step 28 |
| SQ3 | Properties, records, `with` expressions, equality | Records vs classes: when two objects are "equal" | During step 28/29 |
| SQ4 | Generics (`List<T>`, writing `Result<T>`) | Like TS generics, but they exist at runtime too | After step 29 |
| SQ5 | Delegates, lambdas, `Func<T>` and `Action<T>` | What `x => x.Price` really is | Before step 31 (LINQ) |
| SQ6 | LINQ deep dive + `IEnumerable` vs `IQueryable` | Deferred execution trap; SQL vs memory | During step 31 |
| SQ7 | Pattern matching and `switch` expressions | Modern C# style, very common in interviews | Before step 33 |
| SQ8 | Extension methods | How `services.AddDbContext(...)` works under the hood | After step 28 |
| SQ9 | Interfaces vs abstract classes, inheritance | OOP basics Danish interviewers often ask about | Before step 35 |
| SQ10 | `async` deep dive: `Task.WhenAll`, `ValueTask`, deadlocks with `.Result` | Avoid the classic async traps | After step 30 |
| SQ11 | Collections: `Dictionary`, `HashSet`, `Queue`, immutable collections | Picking the right tool | Before step 35 |
| SQ12 | Exceptions: custom exceptions, `finally`, `using` and `IDisposable` | Cleaning up resources | After step 29 |
| SQ13 | SOLID and clean architecture (talk + small example) | Interview vocabulary for Danish companies | After step 36 |
