# Card Rewards Optimizer
- [x] Fix account creation rejecting the preview's email-confirmation return address; regression tests pass, real temporary-account sign-in/refresh/sign-out verified, and simulated signup confirmation checked.
- [x] Explain why example spending remains labeled “Demo data”; changing the display name does not create financial records.
- [x] Use saved external settings through a same-origin authentication proxy, without exposing configured keys or URLs; administrative key is not used for ordinary sign-in.
- [x] Verify token validation and real external sign-in error handling (successful real login still needs a confirmed external account).
- [x] Switch email sign-in, signup, session and sign-out to the requested external authentication project.
- [x] Prevent external accounts from accessing existing Cloud records; verified real invalid-login requests and simulated session/sign-out (real successful login needs a confirmed external account).
- [ ] Restore private saving after the external database is configured (blocked: external schema and migration access).
- [x] Build dashboard, picker, transaction history, wallet, and Linkpoints tracker.
- [x] Connect private accounts, transactions, receipt storage, and live updates.
- [x] Test reward rules and verify desktop/mobile flows.
- [x] Save profiles with display names and avatars; show signed-in identity.
- [x] Show Singapore rate updates with clear supplied-rate provenance.
- [x] Check Stockback, dollar cashback, and KrisFlyer mile distinctions against issuer sources.
- [x] Let users save multiple cards without collecting full card numbers or security codes.
- [x] Compare Singapore credit cards by estimated cashback and link to official bank application pages.
- [x] Remove all card-number collection; identify cards by bank product details only.
- [x] Make the interface more fun with playful colors and reward celebrations.

## Cross-bank purchase picker
- [x] Add verified DBS and competitor base cashback/miles products.
- [x] Compare a purchase across selected cards in SGD-equivalent reward value.
- [x] Show best cashback, Stockback, and miles options with assumptions and official sources.
- [x] Test calculations and verify desktop/mobile purchase comparisons.
