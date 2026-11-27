/*
IMPORTANT:
The existing invitation acceptance flow must not overwrite a password
for a User who is already ACTIVE.

User is a global identity. A password belongs to the User, not to a
SchoolMembership.

Recommended repository behavior:

1. Find the User by invitation.email.
2. If user.status === ACTIVE OR user.emailVerifiedAt !== null:
   - do NOT update passwordHash.
   - activate only the invited SchoolMembership.
   - mark Invitation ACCEPTED.
3. If the User is still INVITED/unverified:
   - set passwordHash from the supplied password.
   - set emailVerifiedAt.
   - set status ACTIVE.
4. Issue a school access token for the newly activated membership.

The invitation token itself proves possession of the invitation email
address, so an already-active account does not need a new global password.

For a cleaner API, make password optional only for an already-active user
after the preview endpoint has established that state, or keep the same
request shape and simply ignore passwordHash for active users.

Do NOT use:
  data: { passwordHash, status: "ACTIVE", emailVerifiedAt: new Date() }
unconditionally.
*/
