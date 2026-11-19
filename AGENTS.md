# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

## React conventions

- Destructure query results at the `useQuery` call, renaming `data` to its domain meaning. Do not keep a query object only to read properties such as `query.data` later.
- Use React Hook Form and controlled components for related screen filters and form fields. Avoid separate `useState` calls for filter values when a typed form can own them together.
- Before creating a new input, check the existing form controllers and patterns used by the other mobile projects.

## Domain boundaries

- Keep `src/domains/[domain]` limited to requests, API contract types, and helpers used directly to build, parse, or normalize those requests and responses.
- Do not place presentation helpers, map transformations, formatting, component state, or other consumer-specific utilities inside a domain.
- If an auxiliary is used by a single screen or component, keep it in a nearby `helpers.ts` file. Move it to `src/utils` only when it is genuinely shared by multiple consumers.
