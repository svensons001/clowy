---
name: saas-checkout-discount-research
description: For SaaS coupons that differ by billing interval, verify live checkout and billing terms, then give a loss-minimizing redemption path with sources.
---

# SaaS checkout discount research

Use this when a promotion, coupon, or discount code appears to work for one billing interval but not another, or when the user asks how to redeem it without losing value. The intended result is a sourced answer about where the code applies, what the provider actually promises, and the safest redemption order. Success means observed checkout behavior is separated from public documentation and unverified assumptions.

## Procedure

1. Establish the plan, code scope, billing interval, expiry, and any limits from the user's evidence. Keep the code private and share it only through an appropriate private support channel when needed.
2. Read the live pricing, billing documentation, terms, and support pages. Record the interval prices, renewal and proration rules, discount portability, refund/credit exceptions, and support route. Put a direct source URL beside each material claim.
3. Check the real checkout for each relevant interval when an authorized session makes that possible. Distinguish the provider's own UI from a hosted checkout such as Stripe or Polar, and look for both an inline field and a link such as "Add promotion code" or "Redeem code". If login, payment, or account state prevents access, say exactly which checkout state remains unverified; never infer it from another interval, the pricing page, or frontend assets.
4. Do not treat prorated plan switching as proof that a discount transfers. If official documentation says some discounts cannot move between intervals, recommend a switch only after written support confirmation covering the code's value, duration, and treatment at renewal. Separate documented entitlements from requests for manual application, credit, refund, or other accommodation; never promise the latter without confirmation.
5. Default to the loss-minimizing sequence: preserve the code terms and expiry evidence, resolve the redemption path with support before payment, and pay only when the final checkout shows the intended plan, interval, discount, total, and renewal terms. Save the resulting invoice or receipt.
6. Answer each requested question with concrete steps and sources, explicitly marking what was checked and what stayed open. A short copy-paste support request is useful when the safest route depends on the provider's answer.

Success means the user can act without assuming that a missing field in one checkout, prorated switching, or a refund policy guarantees redemption of an interval-specific code.