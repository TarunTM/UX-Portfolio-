import { Code2, PenTool } from 'lucide-react';
import type { PersonaId } from '../../data/portfolioData';

/** Each agent's role mark: a pen for the designer, code brackets for the engineer. */
export function RoleIcon({ personaId, className }: { personaId: PersonaId; className?: string }) {
  const Icon = personaId === 'design-engineer' ? Code2 : PenTool;
  return <Icon className={className} strokeWidth={2.25} aria-hidden="true" />;
}
