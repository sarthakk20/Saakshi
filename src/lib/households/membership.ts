export const MAX_HOUSEHOLD_MEMBERS = 5;

export function canAddMember(activeMemberCount: number): boolean {
  if (!Number.isInteger(activeMemberCount) || activeMemberCount < 0) {
    return false;
  }

  return activeMemberCount < MAX_HOUSEHOLD_MEMBERS;
}