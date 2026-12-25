import {
  TaskCardRoot,
  TaskCardHeader,
  TaskCardDescription,
  TaskCardTags,
  TaskCardAiActions,
  TaskCardFooter,
} from './TaskCardParts';

export const TaskCard = Object.assign(TaskCardRoot, {
  Header: TaskCardHeader,
  Description: TaskCardDescription,
  Tags: TaskCardTags,
  AiActions: TaskCardAiActions,
  Footer: TaskCardFooter,
});

export type {
  TaskCardProps,
  TaskCardHeaderProps,
  TaskCardDescriptionProps,
  TaskCardTagsProps,
  TaskCardAiActionsProps,
  TaskCardFooterProps,
} from './TaskCardParts';
