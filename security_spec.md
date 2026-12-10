# StaffCraft Academy Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. All learner data (`users`, `progress`, `dailyTargets`, `conversations`, `messages`, `virtualCalls`) is strictly private to the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
2. Unverified users or unauthenticated requests cannot read or write any document.
3. Every document write enforces exact schema allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update) and explicit `.size()` boundaries on strings, lists, and IDs.
4. Subcollection records require parent document existence (`exists(...)`) and matching `userId` / `conversationId` ownership.
5. `createdAt` and `updatedAt` timestamps must equal `request.time` (server timestamp), never client-spoofed strings, and `createdAt` + `userId` are immutable after creation.

## 2. "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-User Read (`UserProfile`)**: User B tries to `get(/users/{userA})`.
2. **Unverified Email Spoof (`UserProfile`)**: User with `email_verified: false` tries to create `/users/{uid}`.
3. **Ghost Field Shadow Create (`UserProfile`)**: Verified owner creates `/users/{uid}` with extra field `isAdmin: true`.
4. **UID Spoofing (`DailyTargetLog`)**: User A creates `/users/{userA}/dailyTargets/2026-12-04` with `userId: "userB"`.
5. **Path ID Poisoning (`TutorConversation`)**: Owner creates `/users/{uid}/conversations/{1500-char-string}`.
6. **Client Timestamp Spoof (`DailyTargetLog`)**: Owner sends client-forged Date instead of `serverTimestamp()` (`request.time`).
7. **Orphan Subcollection Create (`TutorMessage`)**: Owner writes to `/users/{uid}/conversations/nonexistent/messages/m1` where parent conversation does not exist.
8. **Shadow Update (`TutorConversation`)**: Owner updates `createdAt` or `userId` on existing conversation.
9. **Blanket Collection Scraping (`list` on `/users`)**: Authenticated user queries `collection(db, 'users')`.
10. **Oversized Content DoW (`TutorMessage`)**: Owner sends a `content` string > 20,000 characters.
11. **Unbounded List Injection (`UserProgressState`)**: Owner writes 100 items into `quizHistory` (max 30).
12. **Type Poisoning Update (`VirtualCallRecord`)**: Owner updates `evaluationScore` to a boolean `true` or out-of-range integer `999`.
