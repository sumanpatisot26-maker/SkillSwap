import type { Member } from '../types/skillswap';
import { getMemberAvatarUrl } from '../utils/media';
import { SmartImage } from './SmartImage';

interface MentorAvatarProps {
  member: Pick<Member, 'id' | 'name' | 'initials' | 'avatarColor'> | undefined;
  sizeClass?: string;
  textClass?: string;
  ringClass?: string;
}

export function MentorAvatar({
  member,
  sizeClass = 'h-9 w-9',
  textClass = 'text-xs',
  ringClass = 'ring-2 ring-white dark:ring-[#100D27]',
}: MentorAvatarProps) {
  const name = member?.name ?? 'Peer Mentor';
  const initials = member?.initials ?? 'PM';
  const gradient = member?.avatarColor ?? 'from-[#7138F5] to-[#9333EA]';
  const src = member ? getMemberAvatarUrl(member.id) : '';

  const fallback = (
    <div
      className={`${sizeClass} shrink-0 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center ${textClass} font-bold text-white ${ringClass}`}
      aria-label={name}
    >
      {initials}
    </div>
  );

  if (!src) return fallback;

  return (
    <SmartImage
      src={src}
      alt={`${name} portrait`}
      className={`${sizeClass} shrink-0 rounded-full ${ringClass} bg-slate-200 dark:bg-[#241044]`}
      fallback={fallback}
    />
  );
}
