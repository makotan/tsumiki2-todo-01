import { Window } from '@bruceblay/materia-ui';
import type { ViewProps } from '../viewKeys';

/** PROJECTS(T6 で実装する)。キーは useViewKeys で受ける */
export function ProjectsView({ focused }: ViewProps) {
  return (
    <Window role="region" aria-label="PROJECTS" className="ql-list-window" data-focused={focused}>
      <p className="mako-window-title">PROJECTS</p>
      <p>プロジェクトの一覧は準備中です(COMING SOON)</p>
    </Window>
  );
}
