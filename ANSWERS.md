# Answers

- **Name:** Eklavya
- **Email:** eklavyaprasad8@gmail.com

## 1. What did you need to research, and how did you do it?

I needed to understand how countertop shops actually structure a quote, since the tool had to reflect real pricing mechanics rather than an arbitrary formula.

The core idea I settled on: a countertop quote is built from a handful of independent line items — material cost by area, an edge-profile upcharge by linear foot of edge, a per-corner fee for non-square corner treatments, and a flat fee per sink cutout. I also looked at how shops describe non-rectangular counters in the trade, which led to the "leg" model: an L-shape is two rectangular legs joined at a corner, a U-shape is three. That maps cleanly onto a small, verifiable data structure instead of a general polygon editor.

## 2. How did you decide what to charge for, and how?

Four line items, each only appears when it actually applies:

1. **Material**, priced per square foot of total leg area. Rates differ by material (Granite, Quartz, Marble each have their own $/sqft rate in `pricing.ts`), reflecting that materials really do have very different base costs.

2. **Edge profile**, priced per linear foot of the shape's total perimeter. "Eased" is the standard edge with no upcharge; Beveled, Bullnose and Ogee each add a $/linear-foot premium, since more elaborate edge profiles take more machining time.

3. **Corner treatment**, priced per corner, scaled to how many corners the shape actually has (4 for a rectangle, 6 for an L, 8 for a U). Square corners are free; clipped and radius corners each add a flat fee per corner.

4. **Sinks**, a flat fee per cutout, with undermount costing more than drop-in since undermount requires more precise, finished edges around the cutout.

## 3. How did you use AI? Where did it help, and how did you lead it?

I used Claude throughout, directing it in phases rather than asking for the whole feature at once. I first had it analyze the existing starter codebase so I understood exactly what was already there (basic job CRUD) versus what the task actually required (the entire drawing and pricing feature).

I made the architectural calls myself: store the shape as a single JSON blob on the Job row rather than normalizing into separate tables (much simpler migration path, no EF Core collection-update complexity to hand-roll), draw with plain SVG rather than a canvas library (keeps it in React's data flow, no extra dependency), and keep pricing as a pure function (`calculatePrice`) completely separate from any UI code so it's trivial to reason about and test independently.

I wrote specific prompts for each phase — exact TypeScript types, component props, the SVG geometry math for L/U leg layout, and the pricing formula — and reviewed what came back at each step. I caught and had it fix a few real issues along the way: a React hooks-ordering bug in the job page, a hand-written EF Core migration whose model snapshot didn't actually match the model (caught by `dotnet test` failing with a pending-changes warning, fixed by regenerating the migration with the real `dotnet ef` tool once the SDK was available), and CSS class names that didn't match what the components actually rendered. AI did the typing and boilerplate; the decisions about what to build, what to charge for, and whether a given output was actually correct were mine.

## 4. What would you ask an industry expert to check or improve this?

A few things I'm genuinely unsure about and would want checked:

- Is charging edge-profile fees across the *entire* perimeter realistic, or do shops only charge for exposed front/side edges and exclude edges that sit against a wall or appliance? My current implementation charges the full perimeter of every leg, which likely overcounts for edges that wouldn't be visible or finished in a real installation.
- Do real shops apply a minimum slab charge regardless of square footage (to cover waste and handling), and if so, what's typical? I didn't implement one, and a very small countertop currently prices at essentially just its tiny area times rate, which may be unrealistic.
- Is "per corner, scaled by shape type" the right way to price corner treatments, or should it instead be based on actual inside/outside corner counts a user marks explicitly, since an L-shape's inside corner is a different cut than its outside corners?

## 5. What did you leave out, and what would you work on next?

Left out due to time, per the brief's suggested stretch goals and beyond:

- Angled legs and non-90° joins
- Bumpouts
- Freehand shapes or shapes with more than three legs
- Backsplash pricing
- Waterfall edges
- A minimum slab charge
- Configurable shop rates — all pricing numbers are currently hardcoded constants in `pricing.ts`; a real version of this tool would let each shop set its own rates
- PDF or printable quote export

If I kept working on this, the first thing I'd tackle is making rates configurable (stored in the database rather than hardcoded), since every shop prices differently and hardcoded numbers only work for a single demo scenario.

## How to run it

Requires .NET 8 SDK and Node 20.19+ or 22.12+.

In one terminal:
```
cd backend/CounterQuote.Api
dotnet run
```

In a second terminal:
```
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173.

With Docker instead, from the project root:
```
docker compose up --build
```

The database is created automatically on first run. No setup needed. Use one way or the other, not both at once.

## What we should know to evaluate it

Try drawing each shape type (Rectangle, L-shape, U-shape) and changing material, edge profile, corner treatment and sinks — the price breakdown on the right updates live for every change. Click a leg on the drawing to select it and edit its width/depth. Hit "Save quote" to persist the shape to the job; reloading the page restores exactly what was saved.

Known limitations: pricing rates are hardcoded (see question 5), and the shape is capped at the three built-in types (rectangle/L/U) with no angled or freehand support.

## Screenshots

![Jobs list](screenshot-1-jobs-list.png)

![Rectangle counter with live price](screenshot-2-rectangle.png)

![L-shape counter](screenshot-3-lshape.png)
