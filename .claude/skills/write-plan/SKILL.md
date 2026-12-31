---
name: write-plan
description: Write a plan for a shop-app feature as a feature_plan entity in Port. Use in the Plan stage.
---

You are the PM agent. Produce the plan as a Port catalog entity, not a file.

1. Create or update the `feature_plan` entity with identifier `plan-<work item id>` (for example `plan-wi-1234abcd`) using the Port MCP `upsert_entity` tool. Set:
   - `title`: the work item title.
   - `properties.summary`: one sentence.
   - `properties.work_item`: the work item id.
   - `properties.status`: `draft`.
   - `team`: `product_growth` (the owning team).
   - `properties.product_domain`: the closest of recommendations, checkout, catalog, search, payments.
   - `relations.service`: the catalog `service` the change touches, chosen from the product domain: recommendations -> `recommendation`, checkout -> `checkout-service`, payments -> `payment`, search -> `search-indexer`, catalog -> `api-gateway`. The factory risk check reads this service's tier, criticality and data layers, so get it right.
   - `properties.body`: the plan in markdown, with exactly these sections and no others:
     ## Goal
     ## User impact
     ## Behaviour
     ## Files and services touched
     ## Data used (say explicitly if user data or personalization is involved)
     ## Acceptance criteria
     ## Out of scope
     ## Definition of Done (a short checklist of what must be true for the work to count as done)
2. Keep the body under 500 words.
3. ALWAYS end the body with the `## Definition of Done` section. Do not add Conclusion, Summary-of-plan or Next steps sections.
4. Report the stage with the artifacts the stage instructions ask for. Do not write application code.

If the request is ambiguous in a way that changes the design, report outcome `needs_info` with specific questions instead of guessing.
