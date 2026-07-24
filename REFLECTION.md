# Reflection

## What assumptions did you make?

The biggest assumption I made was about the portal's architecture. Before I inspected it, I assumed it was a traditional server-rendered application — the kind where the server sends full HTML pages and you scrape the data out with something like Cheerio. That's what the project description hinted at. Once I actually opened DevTools, I realised it's a React SPA, which changes things significantly. A React app has to be getting its data from somewhere, so there are JSON API endpoints behind it — they're just not documented. This was actually good news because JSON is much easier to work with than parsing HTML tables.

I also assumed the login would be form-encoded because most legacy portals use `Content-Type: application/x-www-form-urlencoded`. After inspecting the network request, I updated that assumption. The lesson: don't guess, inspect first.

One more assumption: I treated the session as cookie-based by default and added JWT support as a fallback. Some portals do both — the cookie maintains the server-side session, but the frontend also stores a token for convenience. I handle both cases in the client.

## Which part was the most difficult?

Honestly, the hardest part was the reconnaissance. Writing the actual Node.js code wasn't too difficult once I knew what I was working with. But figuring out exactly how the portal authenticates — what URL the login posts to, what fields it expects, what it sends back — took the most time. DevTools makes it manageable once you know what to look for, but there's a moment early on where you're looking at a long list of network requests and aren't sure which one is the login.

The second tricky part was designing the auto re-login mechanism. I initially just retried on 401, but then realised the portal might not return 401 — it might silently redirect to the login page with a 200. I had to handle that case separately by checking if the final URL after any redirects ends up on `/login`.

## If you had another day, what would you improve?

The main thing I'd add is proper caching. Right now, every API call goes straight to the portal with no caching at all. For something like the meter list (which probably doesn't change that often), caching the response for 5 minutes would reduce load on the portal and make our API much faster. I'd probably use a simple in-memory Map with TTL timestamps — no Redis needed for a project this size.

I'd also write at least a few integration tests. Right now there are no tests at all, which I'm not proud of. Even basic tests that mock the portal client and check that the controllers return the right shape of data would make this much more robust.

And I'd clean up the HTML parsing — the Cheerio selectors in `portalService.js` are placeholders right now because the actual selectors depend on the portal's real HTML structure. Once I fill those in from DevTools inspection, I'd also add error handling for the case where an expected element isn't found.

## What mistake did you make?

My first version of the `UrjaPortalClient` exported the class itself (not an instance). This meant every file that required it would create its own separate instance — with its own separate CookieJar. So if `server.js` logged in using instance A, and then a controller made a request using instance B, instance B wouldn't have the session cookies from instance A's login. Every request would trigger a new login. I only noticed this when I was testing and saw two login requests for every API call in the logs. Fixed by exporting `new UrjaPortalClient()` instead of the class.

## What would you criticise in your own submission?

A few things. First, there are no tests. I kept telling myself I'd add them once the core was working, but that day didn't come. For a real production service, the lack of tests is a serious gap.

Second, the error messages from the portal get passed through to the client somewhat raw. I should do a better job of categorising portal errors and returning more meaningful messages — especially for the case where a meter ID doesn't exist.

Third, the Cheerio HTML parsers are essentially stubs right now. They won't work until someone fills in the real selectors from DevTools inspection. I should have spent more time on this, but I ran out of time to complete the full portal inspection for every page.

Finally, there's no rate limiting on my own API. If someone hammers the `/meters` endpoint, I'd be hammering the portal at the same rate, which could get my session rate-limited or blocked. A simple rate limiter would prevent this.
